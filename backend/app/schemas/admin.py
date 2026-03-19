from pydantic import BaseModel


class AdminDashboardResponse(BaseModel):
    total_users: int
    total_posts: int
    total_comments: int
    total_reviews: int
    total_contact_messages: int
    latest_activity: list[dict]
