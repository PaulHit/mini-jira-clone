import React, { useState, useEffect } from "react";
import axios from "axios";
import { DndContext, useDraggable, useDroppable } from "@dnd-kit/core";

const TicketCard = ({ ticket }) => {
	const { attributes, listeners, setNodeRef, transform } = useDraggable({
		id: ticket.id.toString(),
		data: { ...ticket },
	});

	const style = transform
		? {
				transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
			}
		: undefined;

	const priorityColor =
		ticket.priority === "critical"
			? "bg-red-100 border-red-500"
			: ticket.priority === "high"
				? "bg-orange-100 border-orange-500"
				: "bg-blue-50 border-blue-300";

	return (
		<div
			ref={setNodeRef}
			style={style}
			{...listeners}
			{...attributes}
			className={`p-4 mb-3 rounded shadow-sm border-l-4 cursor-grab bg-white ${priorityColor}`}
		>
			<h4 className="font-bold text-gray-800">{ticket.title}</h4>
			<p className="text-sm text-gray-600 mb-2">{ticket.description}</p>
			<div className="flex justify-between text-xs text-gray-500">
				<span>{ticket.assignee}</span>
				<span className="uppercase font-semibold">{ticket.priority}</span>
			</div>
		</div>
	);
};

const Column = ({ title, status, tickets }) => {
	const { setNodeRef } = useDroppable({
		id: status,
	});

	return (
		<div className="flex-1 min-w-[300px] bg-gray-100 p-4 rounded-lg mr-4">
			<h2 className="text-xl font-bold mb-4 uppercase text-gray-700">
				{title}
			</h2>
			<div ref={setNodeRef} className="min-h-[500px]">
				{tickets.map((ticket) => (
					<TicketCard key={ticket.id} ticket={ticket} />
				))}
			</div>
		</div>
	);
};

function App() {
	const [tickets, setTickets] = useState([]);

	useEffect(() => {
		fetchTickets();
	}, []);

	const fetchTickets = async () => {
		try {
			const res = await axios.get("http://localhost:5001/tickets");
			setTickets(res.data);
		} catch (error) {
			console.error("Error fetching tickets:", error);
		}
	};

	const handleDragEnd = async (event) => {
		const { active, over } = event;

		if (!over) return;

		const ticketId = active.id;
		const newStatus = over.id;

		setTickets((prev) =>
			prev.map((t) =>
				t.id.toString() === ticketId ? { ...t, status: newStatus } : t
			)
		);

		try {
			await axios.put(`http://localhost:5001/tickets/${ticketId}/status`, {
				status: newStatus,
			});
			console.log("Status updated successfully!");
		} catch (error) {
			console.error("Failed to update ticket status: ", error);
			alert("Failed to save change to server. Check console.");
		}
	};

	const [filter, setFilter] = useState("all");

	const filteredTickets = tickets.filter((t) =>
		filter === "all" ? true : t.priority === filter
	);

	return (
		<div className="p-10 h-screen bg-gray-200">
			<div className="flex justify-between items-center mb-8">
				<h1 className="text-3xl font-bold text-gray-800">Mini-Jira Board</h1>

				{}
				<select
					className="p-2 rounded border border-gray-300"
					onChange={(e) => setFilter(e.target.value)}
				>
					<option value="all">All Priorities</option>
					<option value="critical">Critical</option>
					<option value="high">High</option>
					<option value="medium">Medium</option>
					<option value="low">Low</option>
				</select>
			</div>

			<DndContext onDragEnd={handleDragEnd}>
				<div className="flex flex-row overflow-x-auto">
					<Column
						title="To Do"
						status="todo"
						tickets={filteredTickets.filter((t) => t.status === "todo")}
					/>
					<Column
						title="In Progress"
						status="inprogress"
						tickets={filteredTickets.filter((t) => t.status === "inprogress")}
					/>
					<Column
						title="Done"
						status="done"
						tickets={filteredTickets.filter((t) => t.status === "done")}
					/>
				</div>
			</DndContext>
		</div>
	);
}

export default App;
