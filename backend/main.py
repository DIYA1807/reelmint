from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import httpx
import os
import json

load_dotenv()

app = FastAPI(title="ReelMint API 🌿", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

GROQ_API_KEY = os.getenv("GROQ_API_KEY", " ")
ELEVENLABS_API_KEY = os.getenv("ELEVENLABS_API_KEY", " ")
STABILITY_API_KEY = os.getenv("STABILITY_API_KEY", " ")

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
ELEVENLABS_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"

NICHE_PROMPTS = {
    "skincare": "You are a skincare content expert for Indian beauty brands like Foxtale, Swiss Beauty, Dermaco, Mars. Write short-form video scripts in a friendly, relatable tone for Indian audiences.",
    "tech": "You are a tech/AI content creator. Write short-form video scripts explaining AI and tech topics in a simple, engaging, Gen-Z friendly tone.",
    "general": "You are a versatile content creator. Write engaging short-form video scripts for social media."
}

class ScriptRequest(BaseModel):
    topic: str
    niche: str = "general"
    duration: int = 30
    style: str = "informative"

class VoiceRequest(BaseModel):
    text: str
    voice_id: str = ELEVENLABS_VOICE_ID

class ImageRequest(BaseModel):
    prompts: list[str]

@app.get("/")
def root():
    return {"app": "ReelMint 🌿", "status": "live", "version": "1.0.0"}

@app.post("/generate-script")
async def generate_script(req: ScriptRequest):
    system_context = NICHE_PROMPTS.get(req.niche, NICHE_PROMPTS["general"])
    word_count = 75 if req.duration == 30 else 150

    prompt = f"""
{system_context}

Create a {req.duration}-second {req.style} video script about: "{req.topic}"

Return ONLY a JSON object, no markdown, no backticks:
{{
  "hook": "Opening line that grabs attention (1 punchy sentence)",
  "body": ["Point 1", "Point 2", "Point 3"],
  "cta": "Call to action ending (1 sentence)",
  "full_script": "Complete script as one paragraph (~{word_count} words)",
  "image_prompts": ["Cinematic visual prompt 1", "Visual prompt 2", "Visual prompt 3"],
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"]
}}
"""

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                GROQ_URL,
                headers={
                    "Authorization": f"Bearer {GROQ_API_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "llama-3.3-70b-versatile",
                    "messages": [
                        {"role": "system", "content": system_context},
                        {"role": "user", "content": prompt}
                    ],
                    "temperature": 0.7,
                    "max_tokens": 1000
                }
            )
            response.raise_for_status()
            data = response.json()
            raw_text = data["choices"][0]["message"]["content"]
            clean = raw_text.strip().replace("```json", "").replace("```", "").strip()
            result = json.loads(clean)
            return {"success": True, "script": result}
    except json.JSONDecodeError:
        return {"success": True, "script": {"full_script": raw_text, "raw": True}}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Script generation failed: {str(e)}")

@app.post("/generate-voice")
async def generate_voice(req: VoiceRequest):
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            response = await client.post(
                f"https://api.elevenlabs.io/v1/text-to-speech/{req.voice_id}",
                headers={"xi-api-key": ELEVENLABS_API_KEY, "Content-Type": "application/json"},
                json={
                    "text": req.text,
                    "model_id": "eleven_monolingual_v1",
                    "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}
                }
            )
            response.raise_for_status()
            audio_path = "/tmp/reelmint_voice.mp3"
            with open(audio_path, "wb") as f:
                f.write(response.content)
            return {"success": True, "audio_path": audio_path}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Voice generation failed: {str(e)}")

@app.post("/generate-images")
async def generate_images(req: ImageRequest):
    results = []
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            for i, prompt in enumerate(req.prompts):
                response = await client.post(
                    "https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image",
                    headers={"Authorization": f"Bearer {STABILITY_API_KEY}", "Content-Type": "application/json"},
                    json={
                        "text_prompts": [{"text": prompt, "weight": 1}],
                        "cfg_scale": 7,
                        "height": 1024,
                        "width": 576,
                        "samples": 1,
                        "steps": 30
                    }
                )
                response.raise_for_status()
                data = response.json()
                results.append({"index": i, "base64": data["artifacts"][0]["base64"], "prompt": prompt})
        return {"success": True, "images": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image generation failed: {str(e)}")

@app.post("/generate-full")
async def generate_full(req: ScriptRequest):
    script_result = await generate_script(req)
    if not script_result["success"]:
        raise HTTPException(status_code=500, detail="Script generation failed")
    return {
        "success": True,
        "topic": req.topic,
        "niche": req.niche,
        "script": script_result["script"],
        "next_steps": {
            "voice": "POST /generate-voice with full_script text",
            "images": "POST /generate-images with image_prompts array"
        }
    }