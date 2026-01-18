from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "EthicChain AI API"
    API_V1_STR: str = "/api/v1"
    
    # CORS Origins (comma separated list for prod, * for dev)
    BACKEND_CORS_ORIGINS: list[str] = ["*"] # Allow all for local dev to avoid port conflicts

    # Database
    MONGO_URI: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "ethicchain_ai"

    # External APIs (Keep these secret in .env)
    NEWS_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
