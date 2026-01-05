import React, { useState, useEffect } from "react";
import axios from "axios";
import {
	DndContext,
	useDraggable,
	useDroppable,
	PointerSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core";

const PRIORITY_MAP = {
	critical: 1,
	high: 2,
	medium: 3,
	low: 4,
};

// --- COMPONENTS ---

const TicketCard = ({ ticket, onDelete, onClick }) => {
	const { attributes, listeners, setNodeRef, transform } = useDraggable({
		id: ticket.id.toString(),
		data: { ...ticket },
	});

	const style = transform
		? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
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
			onClick={() => onClick(ticket)}
			className={`relative group p-4 mb-3 rounded shadow-sm border-l-4 cursor-pointer bg-white ${priorityColor}`}
		>
			{/* Delete Button */}
			<button
				onPointerDown={(e) => e.stopPropagation()}
				onClick={(e) => {
					e.stopPropagation();
					onDelete(ticket.id);
				}}
				className="absolute top-2 right-2 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity z-10 cursor-pointer"
				title="Delete Ticket"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					fill="none"
					viewBox="0 0 24 24"
					strokeWidth={1.5}
					stroke="currentColor"
					className="w-5 h-5"
				>
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
					/>
				</svg>
			</button>
			<h4 className="font-bold pr-6">{ticket.title}</h4>
			<p className="text-sm opacity-80 mb-2">{ticket.description}</p>
			<div className="flex justify-between text-xs opacity-70">
				<span>{ticket.assignee}</span>
				<span className="uppercase font-semibold">{ticket.priority}</span>
			</div>
		</div>
	);
};

const Column = ({ title, status, tickets, onDeleteTicket, onEditTicket }) => {
	const { setNodeRef } = useDroppable({ id: status });

	return (
		<div className="flex-1 min-w-[300px] bg-gray-100 p-4 rounded-lg mr-4">
			<h2 className="text-xl font-bold mb-4 uppercase text-gray-700">
				{title}
			</h2>
			<div ref={setNodeRef} className="min-h-[500px]">
				{tickets.map((ticket) => (
					<TicketCard
						key={ticket.id}
						ticket={ticket}
						onDelete={onDeleteTicket}
						onClick={onEditTicket}
					/>
				))}
			</div>
		</div>
	);
};

// --- MAIN APP ---

function App() {
	const [tickets, setTickets] = useState([]);
	const [filter, setFilter] = useState("all");

	// Modal State (Used for both Create and Edit)
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [editingTicketId, setEditingTicketId] = useState(null); // Null = Create Mode, ID = Edit Mode
	const [newTicket, setNewTicket] = useState({
		title: "",
		description: "",
		priority: "medium",
		assignee: "",
	});

	// Delete Modal State
	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
	const [ticketToDelete, setTicketToDelete] = useState(null);

	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
	);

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

	// Open Modal for Creating (Reset form)
	const handleOpenCreateModal = () => {
		setEditingTicketId(null);
		setNewTicket({
			title: "",
			description: "",
			priority: "medium",
			assignee: "",
		});
		setIsModalOpen(true);
	};

	// Open Modal for Editing (Fill form)
	const handleEditClick = (ticket) => {
		setEditingTicketId(ticket.id);
		setNewTicket({
			title: ticket.title,
			description: ticket.description,
			priority: ticket.priority,
			assignee: ticket.assignee,
		});
		setIsModalOpen(true);
	};

	// Unified Save Function (Handles both Create and Edit)
	const handleSaveTicket = async (e) => {
		e.preventDefault();
		try {
			if (editingTicketId) {
				// --- EDIT MODE ---
				const res = await axios.put(
					`http://localhost:5001/tickets/${editingTicketId}`,
					newTicket
				);
				setTickets((prev) =>
					prev.map((t) => (t.id === editingTicketId ? res.data : t))
				);
			} else {
				const res = await axios.post(
					"http://localhost:5001/tickets",
					newTicket
				);
				setTickets([...tickets, res.data]);
			}

			setIsModalOpen(false);
			setEditingTicketId(null);
			setNewTicket({
				title: "",
				description: "",
				priority: "medium",
				assignee: "",
			});
		} catch (error) {
			console.error("Error saving ticket:", error);
		}
	};

	const confirmDelete = (id) => {
		setTicketToDelete(id);
		setIsDeleteModalOpen(true);
	};

	const executeDelete = async () => {
		if (!ticketToDelete) return;
		try {
			await axios.delete(`http://localhost:5001/tickets/${ticketToDelete}`);
			setTickets((prev) => prev.filter((t) => t.id !== ticketToDelete));
			setIsDeleteModalOpen(false);
			setTicketToDelete(null);
		} catch (error) {
			console.error("Error deleting ticket:", error);
			alert("Failed to delete ticket");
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
						onClick={handleOpenCreateModal}
						className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-bold cursor-pointer"
					>
						+ New Ticket
					</button>
				</div>
			</div>

			<DndContext sensors={sensors} onDragEnd={handleDragEnd}>
				<div className="flex flex-row overflow-x-auto">
					<Column
						title="To Do"
						status="todo"
						tickets={filteredTickets.filter((t) => t.status === "todo")}
						onDeleteTicket={confirmDelete}
						onEditTicket={handleEditClick}
					/>
					<Column
						title="In Progress"
						status="inprogress"
						tickets={filteredTickets.filter((t) => t.status === "inprogress")}
						onDeleteTicket={confirmDelete}
						onEditTicket={handleEditClick}
					/>
					<Column
						title="Done"
						status="done"
						tickets={filteredTickets.filter((t) => t.status === "done")}
						onDeleteTicket={confirmDelete}
						onEditTicket={handleEditClick}
					/>
				</div>
			</DndContext>

			{/* UNIFIED CREATE/EDIT MODAL */}
			{isModalOpen && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
					<div className="bg-white p-6 rounded-lg w-96 shadow-xl">
						<h2 className="text-xl font-bold mb-4">
							{editingTicketId ? "Edit Ticket" : "Create New Ticket"}
						</h2>
						<form onSubmit={handleSaveTicket}>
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
								placeholder="Assignee"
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
									className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded cursor-pointer"
								>
									Cancel
								</button>
								<button
									type="submit"
									className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 cursor-pointer"
								>
									{editingTicketId ? "Save Changes" : "Create"}
								</button>
							</div>
						</form>
					</div>
				</div>
			)}

			{/* DELETE CONFIRMATION MODAL */}
			{isDeleteModalOpen && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
					<div className="bg-white p-6 rounded-lg w-96 shadow-xl border-l-4 border-red-500">
						<h2 className="text-xl font-bold mb-2 text-gray-800">
							Delete Ticket?
						</h2>
						<p className="text-gray-600 mb-6">
							Are you sure you want to delete this ticket? This action cannot be
							undone.
						</p>
						<div className="flex justify-end gap-2">
							<button
								onClick={() => setIsDeleteModalOpen(false)}
								className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded font-medium cursor-pointer"
							>
								Cancel
							</button>
							<button
								onClick={executeDelete}
								className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-bold cursor-pointer"
							>
								Yes, Delete
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

export default App;
