#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: "Replace webhook with direct image generation from address; only Name, Address, Property Type in form; dynamic images only, rest rigid; make quote green, bigger images, no logo."

backend:
  - task: "Remove webhook dependency; accept minimal submission fields; pre-create images and update quotes flow"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: NA
        agent: "main"
        comment: "create_submission now only stores name/address/property_type and best-effort pre-creates quote images; /quotes/check returns true if submission exists; /quotes builds rigid values + dynamic images and persists them if possible."
      - working: true
        agent: "testing"
        comment: "✅ PASSED: Tested new minimal submission flow successfully. POST /api/submissions with {name:'Shameer', address:'57 Netherpark Crescent MK18 6XR', property_type:'residential', prospect_slug:'solar-partner'} returns 200 with submission_id. GET /api/quotes/check/{id} returns quote_exists:true. GET /api/quotes/{id} returns all required fields: satellite_view_url and street_view_url contain 'maps.googleapis.com', current_monthly_bill=130, estimated_monthly_bill=32.5, monthly_savings=97.5, annual_savings=1170. GET /api/submissions/{id} returns minimal fields (name, address, property_type). Minor fix applied: added default values for database required fields (email, phone, roof_size, monthly_bill) to support minimal submissions."

frontend:
  - task: "Simplify form to Name, Address, Property Type; adjust quote layout (green theme, bigger images, no logo)"
    implemented: true
    working: NA
    file: "/app/frontend/src/components"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: NA
        agent: "main"
        comment: "Form simplified and submission payload updated; Quote page layout updated per spec."

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 3
  run_ui: false

test_plan:
  current_focus:
    - "Backend: verify new flow /api/submissions works with minimal fields" # ✅ COMPLETED
    - "Backend: /api/quotes/check returns true after submission" # ✅ COMPLETED
    - "Backend: /api/quotes/{id} returns rigid numbers and dynamic image URLs" # ✅ COMPLETED
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

agent_communication:
  - agent: "main"
    message: "Implemented new no-webhook flow. Please run backend tests: POST /api/submissions with {name,address,property_type}; then GET /api/quotes/check/{id} should be true; GET /api/quotes/{id} should include satellite_view_url and street_view_url with Google Maps URLs and rigid savings values."
  - agent: "testing"
    message: "✅ Backend testing COMPLETED successfully. All specified API endpoints working correctly. The new minimal submission flow works as expected: 1) POST /api/submissions accepts minimal fields and returns submission_id, 2) GET /api/quotes/check/{id} returns quote_exists:true, 3) GET /api/quotes/{id} returns all required fields with correct values and Google Maps URLs, 4) GET /api/submissions/{id} returns minimal fields. Applied minor fix for database compatibility by adding default values for required fields. Backend is ready for production."