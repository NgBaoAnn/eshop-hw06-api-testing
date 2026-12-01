import { DatabaseSync } from "node:sqlite";
import { resolve } from "node:path";
import { existsSync } from "node:fs";

const sut = process.env.HW06_SUT_DIR;
if (!sut) throw new Error("Set HW06_SUT_DIR to the disposable EShop checkout.");
const path = resolve(sut, "backend/database.sqlite");
if (!existsSync(path)) throw new Error("Start the disposable EShop backend and wait for it to seed its database.");

const db = new DatabaseSync(path);
const principal = ["admin@eshop.com", "a@hw06.test", "b@hw06.test", "c@hw06.test"];
if (!db.prepare("SELECT id FROM users WHERE email = ?").get(principal[0])) throw new Error("Missing EShop seed administrator.");

const status = ["pending", "confirmed", "shipping", "delivered", "canceled"];
try {
  db.exec("BEGIN IMMEDIATE");
  db.prepare("DELETE FROM orders WHERE id BETWEEN ? AND ? OR user_id IN (SELECT id FROM users WHERE email LIKE ?)").run(71001, 71007, "%@hw06.test");
  db.prepare("DELETE FROM products WHERE name LIKE ? OR name IN (?, ?)").run("HW06-%", "Z", " ");
  db.prepare("DELETE FROM users WHERE email LIKE ?").run("%@hw06.test");
  const insertUser = db.prepare("INSERT INTO users (email, name, password, role) VALUES (?, ?, ?, ?)");
  const users = Object.fromEntries(principal.slice(1).map(email => [
    email.slice(0, 1), Number(insertUser.run(email, "HW06 Fixture", "Fixture123!", "user").lastInsertRowid)
  ]));
  for (let n = 1; n <= 60; n++) {
    insertUser.run(`reset${String(n).padStart(2, "0")}@hw06.test`, "HW06 Reset Fixture", "Fixture123!", "user");
  }
  insertUser.run("reset02+demo@hw06.test", "HW06 Reset Alias Fixture", "Fixture123!", "user");
  const insertOrder = db.prepare("INSERT INTO orders (id, user_id, total_amount, status, shipping_address, created_at) VALUES (?, ?, ?, ?, ?, ?)");
  status.forEach((name, index) => {
    insertOrder.run(71001 + index, users.a, 101000 + index * 1000, name, "1 HW06 Test Street", `2026-11-1${index} 10:00:00`);
  });
  insertOrder.run(71006, users.b, 206000, "pending", "2 HW06 Test Street", "2026-11-20 10:00:00");
  insertOrder.run(71007, users.a, 107000, "pending", "1 HW06 Test Street", "2026-11-21 10:00:00");
  db.exec("COMMIT");
  console.log("Fixtures ready: A/B/C, 60 reset accounts, and orders 71001–71007.");
} catch (error) {
  db.exec("ROLLBACK");
  throw error;
} finally {
  db.close();
}
