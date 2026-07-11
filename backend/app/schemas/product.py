from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from .categories import CategoryResponse



# Базовый класс для продуктов
class ProductBase(BaseModel):
    name: str = Field(..., min_length=3, max_length=100, description="Product name")
    description: Optional[str] = Field(None, max_length=500, description="Product description")
    price: float = Field(..., gt=0, description="Product price")
    category_id: int = Field(..., description="Category ID")
    image_url: Optional[str] = Field(None, description="Product image URL")

# Для создания продукта
class PRODUCTCREATE (ProductBase):
    pass

# Для ответа с продуктом
class ProductResponse(ProductBase):
    id: int = Field(..., description="Unique product ID")
    created_at: datetime = Field(..., description="Creation timestamp")
    category: Optional["CategoryResponse"] = Field(None, description="Product category details")
    
    # ✅ Config ВНУТРИ класса!
    class Config:
        from_attributes = True  # Для Pydantic V1
        # или для Pydantic V2 используйте:
        # model_config = ConfigDict(from_attributes=True)

# Для списка продуктов
class ProductListResponse(BaseModel):
    products: list[ProductResponse] = Field(..., description="List of products")
    total: int = Field(..., description="Total number of products")
    
    class Config:
        from_attributes = True