from pydantic_settings import BaseSettings
from typing import List, Optional
import json

class Settings(BaseSettings):
    app_name: str = "Shop"
    debug: bool = True
    database_url: str ="sqlite:////app/shop.db"

    
    # Используем поле с типом List[str]
    cors_origins: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ]
    
    static_dir: str = "static"
    images_dir: str = "static/images"
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        
        # Кастомный парсинг для CORS_ORIGINS из переменных окружения
        @classmethod
        def parse_env_var(cls, field_name: str, raw_val: str):
            if field_name == "cors_origins":
                try:
                    # Пробуем распарсить как JSON
                    return json.loads(raw_val)
                except:
                    # Или разбиваем по запятой
                    return [origin.strip() for origin in raw_val.split(",") if origin.strip()]
            return raw_val

settings = Settings()