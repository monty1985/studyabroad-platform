"""
Test 1: Agent Initialization
This script tests that the counselor agent can be initialized without errors.
"""

import sys
import os

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

# Add agent directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../agents/counselor_agent'))

def test_agent_imports():
    """Test that agent modules can be imported"""
    try:
        from agents.counselor_agent import agent
        from agents.counselor_agent import memory
        from agents.counselor_agent import setup_rag
        print("✅ All agent modules imported successfully")
        return True
    except ImportError as e:
        print(f"❌ Import error: {e}")
        return False

def test_agent_initialization():
    """Test that create_student_counselor_agent function exists and can be imported"""
    try:
        from agents.counselor_agent.agent import create_student_counselor_agent
        print("✅ create_student_counselor_agent function found")
        return True
    except ImportError as e:
        print(f"❌ Function import error: {e}")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_basic_initialization():
    """Test that agent can be initialized with basic parameters"""
    try:
        from agents.counselor_agent.agent import create_student_counselor_agent

        # Create test context
        user_context = """
        Student: Test Student
        Student Type: international_masters
        Location: Bangalore, India
        """

        user_profile = {
            "name": "Test Student",
            "student_type": "international_masters"
        }

        # Try to initialize agent
        agent = create_student_counselor_agent(
            user_context=user_context,
            user_profile=user_profile
        )

        if agent is not None:
            print("✅ Agent initialized successfully")
            return True
        else:
            print("❌ Agent is None")
            return False

    except Exception as e:
        print(f"❌ Initialization error: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    print("=" * 60)
    print("TEST 1: AGENT INITIALIZATION")
    print("=" * 60)

    results = []

    print("\nTest 1.1: Testing module imports...")
    results.append(test_agent_imports())

    print("\nTest 1.2: Testing function import...")
    results.append(test_agent_initialization())

    print("\nTest 1.3: Testing basic agent initialization...")
    results.append(test_basic_initialization())

    print("\n" + "=" * 60)
    print(f"RESULTS: {sum(results)}/{len(results)} tests passed")
    print("=" * 60)

    if all(results):
        print("\n✅ ALL TESTS PASSED - Agent can be initialized")
        sys.exit(0)
    else:
        print("\n❌ SOME TESTS FAILED - Check errors above")
        sys.exit(1)
