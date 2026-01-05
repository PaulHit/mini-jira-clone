const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();
const port = 5001;

app.use(cors());
app.use(express.json());

const pool = new Pool({
	user: process.env.DB_USER || "postgres",
	host: process.env.DB_HOST || "localhost",
	database: process.env.DB_NAME || "minijira",
	password: process.env.DB_PASSWORD || "password",
	port: 5432,
});

app.get("/tickets", async (req, res) => {
	try {
		const allTickets = await pool.query(`
      SELECT * FROM tickets 
      ORDER BY 
        CASE 
          WHEN priority = 'critical' THEN 1
          WHEN priority = 'high' THEN 2
          WHEN priority = 'medium' THEN 3
          WHEN priority = 'low' THEN 4
          ELSE 5
        END ASC,
        created_at DESC
    `);
		res.json(allTickets.rows);
	} catch (err) {
		console.error(err.message);
		res.status(500).send("Server Error");
	}
});

app.post("/tickets", async (req, res) => {
	try {
		const { title, description, priority, assignee } = req.body;
		const newTicket = await pool.query(
			"INSERT INTO tickets (title, description, status, priority, assignee) VALUES ($1, $2, 'todo', $3, $4) RETURNING *",
			[title, description, priority, assignee]
		);
		res.json(newTicket.rows[0]);
	} catch (err) {
		console.error(err.message);
	}
});

app.put("/tickets/:id/status", async (req, res) => {
	try {
		const { id } = req.params;
		const { status } = req.body;

		if (!["todo", "inprogress", "done"].includes(status)) {
			return res.status(400).json({ error: "Invalid status" });
		}

		const updateTicket = await pool.query(
			"UPDATE tickets SET status = $1 WHERE id = $2 RETURNING *",
			[status, id]
		);

		res.json(updateTicket.rows[0]);
	} catch (err) {
		console.error(err.message);
		res.status(500).send("Server Error");
	}
});

app.delete("/tickets/:id", async (req, res) => {
	try {
		const { id } = req.params;
		await pool.query("DELETE FROM tickets WHERE id = $1", [id]);
		res.json({ message: "Ticket deleted successfully" });
	} catch (err) {
		console.error(err.message);
		res.status(500).send("Server Error");
	}
});

app.put("/tickets/:id", async (req, res) => {
	try {
		const { id } = req.params;
		const { title, description, priority, assignee } = req.body;

		const updateTicket = await pool.query(
			"UPDATE tickets SET title = $1, description = $2, priority = $3, assignee = $4 WHERE id = $5 RETURNING *",
			[title, description, priority, assignee, id]
		);

		res.json(updateTicket.rows[0]);
	} catch (err) {
		console.error(err.message);
		res.status(500).send("Server Error");
	}
});

app.listen(port, () => {
	console.log(`Server running on port ${port}`);
});
