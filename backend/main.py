# main.py - FastAPI Backend for Chatbot Application
"""
Chatbot Backend API using FastAPI and Azure OpenAI
Author: Your Name
Date: 2025
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import os
from dotenv import load_dotenv
from openai import AzureOpenAI, AuthenticationError, RateLimitError, APIError
import logging

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Chatbot API",
    description="Backend API for chatbot application using Azure OpenAI",
    version="1.0.0",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "*",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

AZURE_OPENAI_API_KEY = os.getenv("AZURE_OPENAI_API_KEY")
AZURE_OPENAI_ENDPOINT = os.getenv("AZURE_OPENAI_ENDPOINT")
AZURE_OPENAI_API_VERSION = os.getenv("AZURE_OPENAI_API_VERSION")
AZURE_OPENAI_DEPLOYMENT_NAME = os.getenv(
    "AZURE_OPENAI_DEPLOYMENT_NAME",
)  #

try:
    client = AzureOpenAI(
        api_key=AZURE_OPENAI_API_KEY,
        api_version=AZURE_OPENAI_API_VERSION,
        azure_endpoint=AZURE_OPENAI_ENDPOINT,
    )
    logger.info("Azure OpenAI client initialized successfully")
except Exception as e:
    logger.error(f"Failed to initialize Azure OpenAI client: {e}")
    client = None


class QueryRequest(BaseModel):
    """Model for incoming query requests"""

    question: str = Field(..., description="The user's question", min_length=1)
    max_tokens: Optional[int] = Field(
        default=500, description="Maximum tokens in response"
    )
    temperature: Optional[float] = Field(
        default=0.7, description="Response creativity (0-1)"
    )


class QueryResponse(BaseModel):
    """Model for query responses"""

    response: str = Field(..., description="AI-generated response")
    tokens_used: Optional[int] = Field(
        None, description="Number of tokens used"
    )


class HealthResponse(BaseModel):
    """Model for health check response"""

    status: str
    azure_openai_connected: bool


# API Endpoints
@app.get("/", tags=["Root"])
async def root():
    """Root endpoint - API information"""
    return {
        "message": "Chatbot API is running",
        "version": "1.0.0",
        "endpoints": ["/query", "/health", "/docs"],
    }


@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    """Health check endpoint to verify API and Azure OpenAI connection"""
    azure_connected = (
        client is not None and AZURE_OPENAI_API_KEY != "your-api-key-here"
    )

    return HealthResponse(
        status="healthy" if azure_connected else "degraded",
        azure_openai_connected=azure_connected,
    )


@app.post("/query", response_model=QueryResponse, tags=["Chatbot"])
async def process_query(request: QueryRequest):
    """
    Process user query and return AI-generated response

    Args:
        request: QueryRequest containing the user's question

    Returns:
        QueryResponse with AI-generated response

    Raises:
        HTTPException: If query processing fails
    """

    if not request.question or request.question.strip() == "":
        raise HTTPException(status_code=400, detail="Please ask a question!")

    if not client:
        logger.error("Azure OpenAI client not initialized")
        raise HTTPException(
            status_code=503,
            detail="AI service temporarily unavailable. Please check Azure\
            OpenAI configuration.",
        )

    try:
        logger.info(f"Processing query: {request.question[:50]}...")

        messages = [
            {
                "role": "system",
                "content": "You are a helpful AI assistant. Provide clear, \
                concise, and accurate responses to user questions.",
            },
            {"role": "user", "content": request.question},
        ]

        completion = client.chat.completions.create(
            model=AZURE_OPENAI_DEPLOYMENT_NAME,
            messages=messages,
            max_tokens=request.max_tokens,
            temperature=request.temperature,
            top_p=0.95,
            frequency_penalty=0,
            presence_penalty=0,
        )

        ai_response = completion.choices[0].message.content
        tokens_used = (
            completion.usage.total_tokens if completion.usage else None
        )

        logger.info(
            f"Query processed successfully. Tokens used: {tokens_used}"
        )

        return QueryResponse(response=ai_response, tokens_used=tokens_used)

    except AuthenticationError:
        raise HTTPException(
            status_code=401,
            detail="Invalid API key. Please check your Azure OpenAI \
                credentials.",
        )
    except RateLimitError:
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded. Please try again later.",
        )
    except APIError as e:
        raise HTTPException(
            status_code=500, detail=f"Azure OpenAI API error: {e}"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {e}")


if __name__ == "__main__":
    import uvicorn

    # Run with auto-reload for development
    uvicorn.run(
        "main:app", host="0.0.0.0", port=8000, reload=True, log_level="info"
    )
