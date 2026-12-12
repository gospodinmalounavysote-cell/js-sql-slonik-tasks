import { createPool, sql } from "slonik";
import { databaseUrl } from "./database.js";

// BEGIN (write your solution here)
export default async ({ username, phone }, roomNumber, price) => {
  const pool = await createPool(databaseUrl);

  try {
    await pool.transaction(async (connection) => {
      const userId = await connection.oneFirst(sql.unsafe`
        INSERT INTO users (username, phone)
        VALUES (${username}, ${phone})
        RETURNING id
      `);

      const roomId = await connection.oneFirst(sql.unsafe`
        UPDATE rooms
        SET status = 'reserved'
        WHERE room_number = ${roomNumber} AND status = 'free'
        RETURNING id
      `);

      await connection.query(sql.unsafe`
        INSERT INTO orders (user_id, room_id, price)
        VALUES (${userId}, ${roomId}, ${price})
      `);
    });
  } finally {
    await pool.end();
  }
};

// END
