import math


def pagination_meta(page: int, page_size: int, total: int) -> dict:
    pages = math.ceil(total / page_size) if total else 1
    return {
        "page": page,
        "page_size": page_size,
        "total": total,
        "pages": pages,
    }
