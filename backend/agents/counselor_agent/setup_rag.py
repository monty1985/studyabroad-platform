"""
RAG Setup: Embed Knowledge Base Documents

This script:
1. Loads all markdown documents from knowledge_base/
2. Splits them into chunks for better retrieval
3. Embeds them using OpenAI embeddings
4. Stores in Chroma vector database (persisted locally)

Usage:
  python setup_rag.py              # Full re-embedding (default)
  python setup_rag.py --incremental # Add only new documents

Run once to set up the knowledge base, or run again to update with new documents.
"""

import os
import shutil
import argparse
from pathlib import Path
from dotenv import load_dotenv
from langchain_community.document_loaders import DirectoryLoader, TextLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings
from langchain_chroma import Chroma

# Load environment variables
load_dotenv()

# Configuration
KNOWLEDGE_BASE_DIR = "knowledge_base"
CHROMA_DB_DIR = "chroma_db"
CHUNK_SIZE = 1000  # Characters per chunk
CHUNK_OVERLAP = 200  # Overlap between chunks for context continuity


def detect_student_type_from_path(file_path: str) -> str:
    """
    Detect student type from file path.

    Args:
        file_path: Path to the document file

    Returns:
        "international_masters" if in international/ directory, else "us_undergrad"
    """
    path_str = str(file_path).lower()
    if "international" in path_str:
        return "international_masters"
    return "us_undergrad"


def detect_category_from_path(file_path: str) -> str:
    """
    Detect content category from file path.

    Args:
        file_path: Path to the document file

    Returns:
        Category string (e.g., "essay_writing", "financial_aid", "international")
    """
    path_str = str(file_path).lower()

    # Check for specific categories
    if "international" in path_str:
        return "international"
    elif "essay" in path_str or "writing" in path_str:
        return "essay_writing"
    elif "fafsa" in path_str or "financial" in path_str:
        return "financial_aid"
    elif "career" in path_str:
        return "career_info"
    elif "study" in path_str or "time" in path_str:
        return "study_skills"
    elif "application" in path_str:
        return "application_guide"
    else:
        return "general"


def load_documents():
    """Load all markdown documents from knowledge_base directory."""
    print(f"📚 Loading documents from {KNOWLEDGE_BASE_DIR}...")

    # Load all .md files recursively
    loader = DirectoryLoader(
        KNOWLEDGE_BASE_DIR,
        glob="**/*.md",
        loader_cls=TextLoader,
        show_progress=True
    )

    documents = loader.load()
    print(f"✅ Loaded {len(documents)} documents")

    return documents


def split_documents(documents):
    """Split documents into smaller chunks for better retrieval with enhanced metadata."""
    print(f"\n✂️  Splitting documents into chunks...")
    print(f"   Chunk size: {CHUNK_SIZE} characters")
    print(f"   Overlap: {CHUNK_OVERLAP} characters")

    # Use RecursiveCharacterTextSplitter for smart splitting
    # Tries to split on paragraphs, then sentences, then words
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        length_function=len,
        separators=["\n\n", "\n", ". ", " ", ""]  # Priority order for splitting
    )

    chunks = text_splitter.split_documents(documents)

    # Enhance metadata with student_type and category tags
    for chunk in chunks:
        source_path = chunk.metadata.get('source', '')
        chunk.metadata['student_type'] = detect_student_type_from_path(source_path)
        chunk.metadata['category'] = detect_category_from_path(source_path)

    print(f"✅ Created {len(chunks)} chunks with metadata tags")

    return chunks


def create_vectorstore(chunks, incremental=False):
    """
    Create and persist Chroma vector database with embeddings.

    Args:
        chunks: Document chunks to embed
        incremental: If True, add to existing database. If False, create fresh.

    Returns:
        Chroma vectorstore instance
    """
    print(f"\n🔮 {'Updating' if incremental else 'Creating'} embeddings and vector database...")
    print(f"   Using OpenAI text-embedding-3-small model")
    print(f"   This may take a minute...")

    # Initialize OpenAI embeddings
    embeddings = OpenAIEmbeddings(
        model="text-embedding-3-small"  # Fast and cost-effective
    )

    if incremental and os.path.exists(CHROMA_DB_DIR):
        # Load existing vectorstore and add new documents
        print(f"   Mode: Incremental (adding to existing database)")
        vectorstore = Chroma(
            persist_directory=CHROMA_DB_DIR,
            embedding_function=embeddings,
            collection_name="student_counselor_kb"
        )

        # Get existing sources to avoid duplicates
        existing_data = vectorstore.get()
        existing_sources = set(
            metadata.get('source', '')
            for metadata in existing_data.get('metadatas', [])
        )

        # Filter out chunks from already embedded sources
        new_chunks = [
            chunk for chunk in chunks
            if chunk.metadata.get('source', '') not in existing_sources
        ]

        if not new_chunks:
            print(f"   No new documents to add!")
            print(f"   Existing vectors: {len(existing_data.get('ids', []))}")
            return vectorstore

        print(f"   Adding {len(new_chunks)} new chunks...")
        print(f"   Skipping {len(chunks) - len(new_chunks)} already embedded chunks")

        # Add new documents
        vectorstore.add_documents(new_chunks)

        total_vectors = len(vectorstore.get()['ids'])
        print(f"✅ Vector database updated!")
        print(f"   Added: {len(new_chunks)} new vectors")
        print(f"   Total: {total_vectors} vectors")

    else:
        # Create fresh vectorstore (delete existing if present)
        print(f"   Mode: Full re-embedding")
        if os.path.exists(CHROMA_DB_DIR):
            print(f"   Deleting existing database...")
            shutil.rmtree(CHROMA_DB_DIR)

        vectorstore = Chroma.from_documents(
            documents=chunks,
            embedding=embeddings,
            persist_directory=CHROMA_DB_DIR,
            collection_name="student_counselor_kb"
        )

        print(f"✅ Vector database created and saved to {CHROMA_DB_DIR}/")
        print(f"   Collection: student_counselor_kb")
        print(f"   Total vectors: {len(chunks)}")

    return vectorstore


def test_retrieval(vectorstore):
    """Test the vector database with a sample query."""
    print(f"\n🧪 Testing retrieval with sample query...")

    test_query = "How do I write a good college essay?"
    results = vectorstore.similarity_search(test_query, k=3)

    print(f"\nQuery: '{test_query}'")
    print(f"Top 3 results:\n")

    for i, doc in enumerate(results, 1):
        # Get source file name
        source = Path(doc.metadata.get('source', 'unknown')).name
        # Preview first 150 characters
        preview = doc.page_content[:150].replace('\n', ' ')
        print(f"{i}. Source: {source}")
        print(f"   Preview: {preview}...")
        print()

    print("✅ Retrieval test successful!")


def main(incremental=False):
    """
    Main setup pipeline.

    Args:
        incremental: If True, only add new documents. If False, recreate from scratch.
    """
    print("="*70)
    print(f"🚀 RAG KNOWLEDGE BASE SETUP {'(Incremental)' if incremental else '(Full)'}")
    print("="*70)
    print()

    # Check if OpenAI API key is set
    if not os.getenv("OPENAI_API_KEY"):
        print("❌ ERROR: OPENAI_API_KEY not found in .env file")
        return

    # Check if knowledge base directory exists
    if not Path(KNOWLEDGE_BASE_DIR).exists():
        print(f"❌ ERROR: {KNOWLEDGE_BASE_DIR}/ directory not found")
        return

    # Step 1: Load documents
    documents = load_documents()

    if not documents:
        print("❌ No documents found. Please add .md files to knowledge_base/")
        return

    # Step 2: Split into chunks
    chunks = split_documents(documents)

    # Step 3: Create vector database (with incremental support)
    vectorstore = create_vectorstore(chunks, incremental=incremental)

    # Step 4: Test retrieval
    test_retrieval(vectorstore)

    print("\n" + "="*70)
    print("✅ SETUP COMPLETE!")
    print("="*70)
    print(f"""
Your knowledge base is ready to use!

📊 Summary:
   • Documents loaded: {len(documents)}
   • Chunks created: {len(chunks)}
   • Vector DB location: {CHROMA_DB_DIR}/
   • Embedding model: text-embedding-3-small
   • Mode: {'Incremental update' if incremental else 'Full re-embedding'}

🔧 Next Steps:
   1. The vector database will be used automatically by the agent
   2. To add new documents: Run 'python setup_rag.py --incremental'
   3. To fully reset: Run 'python setup_rag.py' (without --incremental)

💡 The agent now has access to:
   • College essay writing guidance (US domestic)
   • FAFSA and financial aid information (US domestic)
   • Computer science career paths
   • Time management and study skills
   • Application timeline and checklist (US domestic)
   • US Masters admissions guide (International students)
   • F-1 visa process (International students)
   • GRE and TOEFL/IELTS preparation (International students)
   • Indian education loans and scholarships
   • SOP/LOR writing guide (International students)
   • OPT/CPT work authorization (International students)
    """)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Setup RAG knowledge base for Student Counselor Agent")
    parser.add_argument(
        "--incremental",
        action="store_true",
        help="Only add new documents (don't re-embed existing ones)"
    )
    args = parser.parse_args()

    main(incremental=args.incremental)
