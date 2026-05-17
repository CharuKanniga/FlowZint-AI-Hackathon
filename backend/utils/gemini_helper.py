import os
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Read API Key
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Configure Gemini
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

def ask_gemini(prompt: str):
    """
    Sends a prompt to Gemini and returns the text response.
    Gracefully handles missing keys and errors.
    """
    if not GEMINI_API_KEY:
        return {"error": "Gemini API key is not configured on the backend. Please add it to backend/.env"}

    if not prompt or not prompt.strip():
        return {"error": "Prompt cannot be empty."}

    try:
        # We wrap the user prompt in a system-like context to ensure it behaves as SecondBrain AI
        full_prompt = f"You are SecondBrain AI, an intelligent productivity and memory operating system. Answer this clearly and professionally using markdown if needed: {prompt}"
        try:
            # Initialize gemini-2.5-flash model
            model = genai.GenerativeModel("gemini-2.5-flash")
            response = model.generate_content(full_prompt)
        except Exception as first_e:
            print(f"Fallback due to: {first_e}")
            # Fallback
            try:
                model = genai.GenerativeModel("gemini-flash-latest")
                response = model.generate_content(full_prompt)
            except Exception:
                model = genai.GenerativeModel("gemini-2.0-flash")
                response = model.generate_content(full_prompt)
        
        if response and response.text:
            return {"reply": response.text}
        else:
            return {"error": "Received an empty response from Gemini."}
            
    except Exception as e:
        print(f"Error communicating with Gemini: {e}")
        return {"error": f"Failed to connect to AI service: {str(e)}"}

def summarize_document(text: str):
    """
    Sends raw document text to Gemini and asks for a structured JSON response.
    """
    if not GEMINI_API_KEY:
        return {"error": "Gemini API key is not configured."}

    if not text or not text.strip():
        return {"error": "Document text is empty."}

    try:
        prompt = f"""
You are an expert AI document analyzer for SecondBrain AI.
Analyze the following document text and extract intelligence.
You MUST return ONLY a raw valid JSON object (no markdown, no backticks).
The JSON MUST exactly match this format:
{{
  "summary": "A concise 1-2 sentence summary of the document.",
  "concepts": ["Concept 1", "Concept 2", "Concept 3", "Concept 4"],
  "insights": ["Actionable insight 1", "Actionable insight 2"]
}}

Document Text:
{text[:15000]}  # limit text length for safety
"""
        try:
            model = genai.GenerativeModel("gemini-2.5-flash")
            response = model.generate_content(prompt)
        except Exception:
            try:
                model = genai.GenerativeModel("gemini-flash-latest")
                response = model.generate_content(prompt)
            except Exception:
                model = genai.GenerativeModel("gemini-2.0-flash")
                response = model.generate_content(prompt)

        import json
        
        # Clean up any markdown code blocks if the model ignored instructions
        res_text = response.text.strip()
        if res_text.startswith("```json"):
            res_text = res_text[7:]
        if res_text.startswith("```"):
            res_text = res_text[3:]
        if res_text.endswith("```"):
            res_text = res_text[:-3]
            
        data = json.loads(res_text.strip())
        return {"data": data}
        
    except json.JSONDecodeError as e:
        print(f"Failed to parse JSON from Gemini: {response.text}")
        return {"error": "Failed to parse AI response into structured data."}
    except Exception as e:
        print(f"Error summarizing document: {e}")
        return {"error": str(e)}


def generate_graph(concepts: list, summaries: list):
    """
    Uses Gemini to infer intelligent graph nodes and edges from a list of concepts.
    Returns {nodes: [...], edges: [...]} as JSON.
    """
    if not GEMINI_API_KEY:
        return {"error": "Gemini API key is not configured."}
    if not concepts:
        return {"error": "No concepts provided."}

    concepts_str = ", ".join(concepts[:40])  # limit for safety
    summaries_str = " | ".join(summaries[:5])

    try:
        prompt = f"""
You are a knowledge graph engine for SecondBrain AI.
Given these concepts and summaries, generate a semantic knowledge graph.
You MUST return ONLY a raw valid JSON object (no markdown, no backticks, no explanation).

Concepts: {concepts_str}
Context: {summaries_str}

Return EXACTLY this format:
{{
  "nodes": [
    {{"id": "node_id", "label": "Concept Name", "group": "category", "highlight": true/false}},
    ...
  ],
  "edges": [
    {{"source": "node_id_1", "target": "node_id_2", "label": "relationship description", "animated": true/false}},
    ...
  ]
}}

Rules:
- Create between 6 and 14 nodes maximum
- Create meaningful semantic edges between related nodes
- Set highlight=true on the 2-3 most important central nodes
- Set animated=true on the most important 3-4 edges
- Group similar concepts (e.g. "frontend", "backend", "theory", "tool")
- Keep node IDs short, alphanumeric, no spaces
"""
        try:
            model = genai.GenerativeModel("gemini-2.5-flash")
            response = model.generate_content(prompt)
        except Exception:
            try:
                model = genai.GenerativeModel("gemini-flash-latest")
                response = model.generate_content(prompt)
            except Exception:
                model = genai.GenerativeModel("gemini-2.0-flash")
                response = model.generate_content(prompt)

        import json
        res_text = response.text.strip()
        if res_text.startswith("```json"):
            res_text = res_text[7:]
        if res_text.startswith("```"):
            res_text = res_text[3:]
        if res_text.endswith("```"):
            res_text = res_text[:-3]

        data = json.loads(res_text.strip())
        return {"data": data}

    except json.JSONDecodeError:
        print(f"[ERROR] Graph JSON parse failed: {response.text[:300]}")
        return {"error": "Failed to parse graph from AI."}
    except Exception as e:
        print(f"[ERROR] generate_graph: {e}")
        return {"error": str(e)}


def ask_gemini_with_context(prompt: str, knowledge_context: str):
    """
    Sends a prompt to Gemini enriched with uploaded document knowledge context.
    """
    if not GEMINI_API_KEY:
        return {"error": "Gemini API key is not configured."}
    if not prompt or not prompt.strip():
        return {"error": "Prompt cannot be empty."}

    try:
        if knowledge_context and knowledge_context.strip():
            full_prompt = f"""You are SecondBrain AI, an intelligent knowledge assistant.
The user has uploaded documents with the following extracted knowledge:

--- UPLOADED KNOWLEDGE CONTEXT ---
{knowledge_context[:8000]}
--- END OF CONTEXT ---

Using this knowledge context when relevant, answer the user's question clearly and professionally.
If your answer references the uploaded knowledge, start your response with: "Based on your uploaded knowledge..."

User question: {prompt}"""
        else:
            full_prompt = f"You are SecondBrain AI, an intelligent productivity and memory operating system. Answer clearly and professionally: {prompt}"

        try:
            model = genai.GenerativeModel("gemini-2.5-flash")
            response = model.generate_content(full_prompt)
        except Exception:
            try:
                model = genai.GenerativeModel("gemini-flash-latest")
                response = model.generate_content(full_prompt)
            except Exception:
                model = genai.GenerativeModel("gemini-2.0-flash")
                response = model.generate_content(full_prompt)

        if response and response.text:
            return {"reply": response.text}
        return {"error": "Received an empty response from Gemini."}

    except Exception as e:
        print(f"[ERROR] ask_gemini_with_context: {e}")
        return {"error": str(e)}
