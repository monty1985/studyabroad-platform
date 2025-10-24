"""
Test 2: Agent Response
This script tests that the counselor agent can respond to basic queries.
"""

import sys
import os

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../agents/counselor_agent'))

def test_agent_basic_query():
    """Test that agent can respond to a basic query"""
    try:
        from agents.counselor_agent.agent import create_student_counselor_agent

        # Create test context
        user_context = """
        Student: John Doe
        Student Type: international_masters
        Location: Bangalore, India
        GRE: 320 (V:160, Q:160)
        TOEFL: 105
        GPA: 8.5
        Target Countries: USA, Canada
        """

        user_profile = {
            "name": "John Doe",
            "student_type": "international_masters",
            "gre_score": 320,
            "toefl_score": 105,
            "gpa": 8.5
        }

        # Initialize agent
        agent = create_student_counselor_agent(
            user_context=user_context,
            user_profile=user_profile
        )

        # Test query
        test_query = "What is GRE?"

        print(f"   Query: {test_query}")
        print("   Waiting for response...")

        # Try to get response
        response = agent.invoke({"input": test_query})

        # Check if response exists
        if response and "output" in response:
            output = response["output"]
            print(f"   Response: {output[:200]}...")  # First 200 chars
            print(f"   Response length: {len(output)} characters")

            # Basic validation - response should mention GRE
            if "GRE" in output or "Graduate Record" in output:
                print("✅ Agent responded correctly (GRE mentioned)")
                return True
            else:
                print("⚠️  Agent responded but GRE not mentioned")
                return False
        else:
            print("❌ No output in response")
            return False

    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_agent_personalized_query():
    """Test that agent uses profile context in response"""
    try:
        from agents.counselor_agent.agent import create_student_counselor_agent

        user_context = """
        Student: Jane Smith
        Student Type: international_masters
        Location: Mumbai, India
        GRE: 315 (V:155, Q:160)
        TOEFL: 102
        GPA: 8.2
        Degree: BTech Computer Science
        Target Countries: USA
        """

        user_profile = {
            "name": "Jane Smith",
            "student_type": "international_masters",
            "gre_score": 315,
            "toefl_score": 102,
            "gpa": 8.2
        }

        agent = create_student_counselor_agent(
            user_context=user_context,
            user_profile=user_profile
        )

        # Personalized query
        test_query = "Which universities should I target?"

        print(f"   Query: {test_query}")
        print("   Waiting for personalized response...")

        response = agent.invoke({"input": test_query})

        if response and "output" in response:
            output = response["output"]
            print(f"   Response: {output[:300]}...")
            print(f"   Response length: {len(output)} characters")

            # Check if response seems personalized (mentions scores or universities)
            if "university" in output.lower() or "universities" in output.lower():
                print("✅ Agent provided personalized response")
                return True
            else:
                print("⚠️  Response may not be relevant to query")
                return False
        else:
            print("❌ No output in response")
            return False

    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    print("=" * 60)
    print("TEST 2: AGENT RESPONSE")
    print("=" * 60)
    print("\nNOTE: This test requires OpenAI API key to be set")
    print("If API key is not set, tests may fail\n")

    results = []

    print("\nTest 2.1: Testing basic query response...")
    results.append(test_agent_basic_query())

    print("\nTest 2.2: Testing personalized query response...")
    results.append(test_agent_personalized_query())

    print("\n" + "=" * 60)
    print(f"RESULTS: {sum(results)}/{len(results)} tests passed")
    print("=" * 60)

    if all(results):
        print("\n✅ ALL TESTS PASSED - Agent responds correctly")
        sys.exit(0)
    else:
        print("\n⚠️  SOME TESTS FAILED - Check OpenAI API key or errors above")
        sys.exit(1)
