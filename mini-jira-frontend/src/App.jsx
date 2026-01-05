import React, { useState, useEffect } from "react";
import axios from "axios";
import { DndContext, useDraggable, useDroppable } from "@dnd-kit/core";

const PRIORITY_MAP = {
	critical: 1,
	high: 2,
	medium: 3,
	low: 4,
};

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
			? "bg-red-50 border-red-500 text-red-700"
			: ticket.priority === "high"
				? "bg-orange-50 border-orange-500 text-orange-700"
				: ticket.priority === "medium"
					? "bg-blue-50 border-blue-500 text-blue-700"
					: "bg-gray-50 border-gray-400 text-gray-700";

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
	const { setNodeRef } = useDroppable({ id: status });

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
	const [filter, setFilter] = useState("all");

	const [isModalOpen, setIsModalOpen] = useState(false);
	const [newTicket, setNewTicket] = useState({
		title: "",
		description: "",
		priority: "medium",
		assignee: "",
	});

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
		} catch (error) {
			console.error("Failed to update status:", error);
		}
	};

	const handleCreateTicket = async (e) => {
		e.preventDefault();
		try {
			const res = await axios.post("http://localhost:5001/tickets", newTicket);
			setTickets([...tickets, res.data]);
			setIsModalOpen(false);
			setNewTicket({
				title: "",
				description: "",
				priority: "medium",
				assignee: "",
			});
		} catch (error) {
			console.error("Error creating ticket:", error);
		}
	};

	const sortedTickets = [...tickets].sort((a, b) => {
		return (PRIORITY_MAP[a.priority] || 5) - (PRIORITY_MAP[b.priority] || 5);
	});

	const filteredTickets = sortedTickets.filter((t) =>
		filter === "all" ? true : t.priority === filter
	);

	return (
		<div className="p-10 h-screen bg-gray-200">
			{/* Header */}
			<div className="flex justify-between items-center mb-8">
				<h1 className="text-3xl font-bold text-gray-800">Mini-Jira Board</h1>

				<div className="flex gap-4">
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

					<button
						onClick={() => setIsModalOpen(true)}
						className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-bold"
					>
						+ New Ticket
					</button>
				</div>
			</div>

			{/* Board */}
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

			{/* Modal Popup */}
			{isModalOpen && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
					<div className="bg-white p-6 rounded-lg w-96 shadow-xl">
						<h2 className="text-xl font-bold mb-4">Create New Ticket</h2>
						<form onSubmit={handleCreateTicket}>
							<input
								type="text"
								placeholder="Title"
								className="w-full p-2 mb-2 border rounded"
								required
								value={newTicket.title}
								onChange={(e) =>
									setNewTicket({ ...newTicket, title: e.target.value })
								}
							/>
							<textarea
								placeholder="Description"
								className="w-full p-2 mb-2 border rounded"
								value={newTicket.description}
								onChange={(e) =>
									setNewTicket({ ...newTicket, description: e.target.value })
								}
							/>
							<select
								className="w-full p-2 mb-2 border rounded"
								value={newTicket.priority}
								onChange={(e) =>
									setNewTicket({ ...newTicket, priority: e.target.value })
								}
							>
								<option value="low">Low</option>
								<option value="medium">Medium</option>
								<option value="high">High</option>
								<option value="critical">Critical</option>
							</select>
							<input
								type="text"
								placeholder="Assignee (e.g. Paul)"
								className="w-full p-2 mb-4 border rounded"
								value={newTicket.assignee}
								onChange={(e) =>
									setNewTicket({ ...newTicket, assignee: e.target.value })
								}
							/>
							<div className="flex justify-end gap-2">
								<button
									type="button"
									onClick={() => setIsModalOpen(false)}
									className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
								>
									Cancel
								</button>
								<button
									type="submit"
									className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
								>
									Create
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
		</div>
	);
}

export default App;
