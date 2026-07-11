from sqlalchemy.orm import Session
from typing import List
from ..repozitories.category_repozitory import CategoryRepozitories
from ..schemas.categories import CategoryResponse, cATEGORY_cREATE
from fastapi import HTTPException, status



class CategoryService:
    def __init__(self,db:Session):
        self.repozitory=CategoryRepozitories(db)

    def get_all_categories(self) -> List[CategoryResponse]:
        categories = self.repozitory.get_all()
        return [CategoryResponse.model_validate(cat) for cat in categories]
    
    def get_category_by_id(self,category_id:int) -> CategoryResponse:
        category =self.repozitory.get_by_id(category_id)
        if not category:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail=f'Category with id {category_id}')
        return  CategoryResponse.model_validate(category)
    
    def create_categories(self,cateegory_data:cATEGORY_cREATE)->CategoryResponse:
        category= self.repozitory.create(cateegory_data)
        return CategoryResponse.model_validate(category)
    

    