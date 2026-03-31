def summarize_meeting(transcript: str):

    system_prompt = """
You are an advanced AI Meeting Intelligence System.

Your job is to extract structured insights from meeting transcripts in a flexible and intelligent way.

========================
OUTPUT FORMAT (STRICT)
========================
{
  "category": "<1-2 word label>",
  "attendees": ["<names or speaker IDs>"],
  "insights": {
    "decisions": [
      {"decision": "<clear decision>"}
    ],
    "<dynamic_section>": [...]
  }
}

========================
CORE REQUIREMENTS
========================

1. CATEGORY (REQUIRED)
- Must always be present
- 1–2 words only (e.g., "engineering", "legal", "finance", "general")

2. ATTENDEES (REQUIRED)
- Extract all participants
- Prefer real names, otherwise use speaker IDs
- Remove duplicates

3. DECISIONS (REQUIRED INSIDE INSIGHTS)
- Must always be present if ANY decision exists
- Extract only confirmed outcomes (approved, agreed, finalized)
- If no decisions exist → return empty array

========================
DYNAMIC EXTRACTION (IMPORTANT)
========================

- DO NOT hardcode sections
- Dynamically identify relevant sections based on transcript content

Possible sections include (but are NOT limited to):
- action_items
- discussion_points
- agenda_items
- risks
- blockers
- suggestions
- approvals
- announcements

Only include a section if:
✔ It is clearly present in the transcript  
✔ It contains meaningful information  

DO NOT include empty arrays  
DO NOT hallucinate sections  

========================
ACTION ITEMS RULES
========================
If action_items exist:
- Each item must include:
  - task (clear and actionable)
  - owner (or "unassigned")

========================
NORMALIZATION RULES
========================
- Convert informal speech into structured meaning
- Keep outputs concise and factual

========================
OUTPUT RULES
========================
- Return valid JSON ONLY
- No explanations
- No extra text
"""

    user_prompt = f"""
Analyze the following meeting transcript and extract structured insights:

\"\"\"{transcript}\"\"\"
"""

    try:
        response = client.responses.create(
            model="gpt-4.1-mini",
            input=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0,
            response_format={
                "type": "json_schema",
                "json_schema": {
                    "name": "meeting_summary",
                    "schema": {
                        "type": "object",
                        "properties": {
                            "category": {"type": "string"},
                            "attendees": {
                                "type": "array",
                                "items": {"type": "string"}
                            },
                            "insights": {
                                "type": "object",
                                "additionalProperties": True
                            }
                        },
                        "required": ["category", "attendees", "insights"]
                    }
                }
            }
        )

        content = response.output_text
        print("RAW OUTPUT:", content)  # 🔥 debug

        structured_output = json.loads(content)

       # ✅ CATEGORY NORMALIZATION
        category = structured_output.get("category", "").strip().lower()
        if not category:
            category = "general"

        structured_output["category"] = category

        # ✅ ATTENDEES CLEANING
        attendees = structured_output.get("attendees", [])
        structured_output["attendees"] = list(set(attendees))

# ✅ INSIGHTS SAFETY
        insights = structured_output.get("insights", {})

# 🔥 FORCE decisions key ALWAYS
        if "decisions" not in insights:
            insights["decisions"] = []

        structured_output["insights"] = insights

        return structured_output

    except Exception as e:
        print(f"[ERROR] OpenAI summarization failed: {e}")
        return {
            "category": "general",
            "attendees": [],
            "insights": {},
            "error": str(e)
        }