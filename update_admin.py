import asyncio
from app.db.database import async_session
from app.db.models import User
from sqlalchemy import update

async def main():
    async with async_session() as db:
        await db.execute(update(User).where(User.username == 'admin').values(role='super_admin'))
        await db.commit()
        print('Admin role updated to super_admin')

if __name__ == "__main__":
    asyncio.run(main())
