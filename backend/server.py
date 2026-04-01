from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import httpx
import os

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Node.js backend URL
NODE_BACKEND_URL = "http://localhost:5000"

@app.get("/health")
async def health():
    return {"status": "ok", "message": "Proxy server running"}

# Proxy all /api requests to Node.js backend
@app.api_route("/api/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"])
async def proxy_to_node(path: str, request: Request):
    try:
        # Get the request body
        body = await request.body()
        
        # Forward the request to Node.js backend
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.request(
                method=request.method,
                url=f"{NODE_BACKEND_URL}/api/{path}",
                content=body,
                headers={
                    key: value for key, value in request.headers.items()
                    if key.lower() not in ['host', 'content-length']
                },
                params=request.query_params
            )
            
            return Response(
                content=response.content,
                status_code=response.status_code,
                headers={
                    key: value for key, value in response.headers.items()
                    if key.lower() not in ['content-encoding', 'content-length', 'transfer-encoding']
                }
            )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Proxy error: {str(e)}"}
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
