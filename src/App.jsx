import React, { useEffect, useMemo, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

const STORAGE_KEY = "ff_v1_events";

function loadEvents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.warn("Failed to load events", e);
    return [];
  }
}

function saveEvents(events) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  } catch (e) {
    console.warn("Failed to save events", e);
  }
}

function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

function BookingModal({ open, slotInfo, onClose, onConfirm }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [duration, setDuration] = useState(60);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (open) {
      setDuration(60);
      setNotes("");
    }
  }, [open]);

  if (!open || !slotInfo) return null;

  const start = new Date(slotInfo.startStr || slotInfo.start);
  const end = new Date(start.getTime() + duration * 60000);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-xl font-semibold mb-4">Réserver un créneau</h2>
        <div className="space-y-3">
          <div className="text-sm" style={{color:"#374151"}}>
            <div><strong>Début :</strong> {start.toLocaleString()}</div>
            <div><strong>Fin estimée :</strong> {end.toLocaleString()}</div>
          </div>

          <div className="grid" style={{gap:"12px", gridTemplateColumns:"1fr 1fr"}}>
            <label className="text-sm">
              <span className="block mb-1">Nom / élève</span>
              <input className="w-full rounded-xl border p-2" value={name} onChange={(e) => setName(e.target.value)} placeholder="Prénom Nom" />
            </label>
            <label className="text-sm">
              <span className="block mb-1">Email</span>
              <input className="w-full rounded-xl border p-2" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="eleve@email.com" />
            </label>
          </div>

          <label className="text-sm block">
            <span className="block mb-1">Durée</span>
            <select className="w-full rounded-xl border p-2" value={duration} onChange={(e) => setDuration(parseInt(e.target.value))}>
              <option value={30}>30 min</option>
              <option value={60}>1 h</option>
              <option value={90}>1 h 30</option>
              <option value={120}>2 h</option>
            </select>
          </label>

          <label className="text-sm block">
            <span className="block mb-1">Notes (optionnel)</span>
            <textarea className="w-full rounded-xl border p-2" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Niveau, objectif, thème du cours…" />
          </label>

          <div className="flex items-center justify-end gap-2 pt-2" style={{display:"flex", justifyContent:"flex-end", gap:"8px"}}>
            <button onClick={onClose} className="rounded-xl px-4 py-2 border">Annuler</button>
            <button onClick={() => onConfirm({ name, email, duration, notes })} className="rounded-xl px-4 py-2" style={{background:"#f59e0b", color:"white"}}>
              Confirmer la réservation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const calendarRef = useRef(null);
  const [events, setEvents] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [slotInfo, setSlotInfo] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setEvents(loadEvents());
  }, []);

  useEffect(() => {
    saveEvents(events);
  }, [events]);

  const handleSelect = (arg) => {
    setError("");
    setSlotInfo(arg);
    setModalOpen(true);
  };

  const handleEventAdd = ({ name, email, duration, notes }) => {
    const start = new Date(slotInfo.startStr || slotInfo.start);
    const end = new Date(start.getTime() + duration * 60000);

    const twelveHours = 12 * 60 * 60 * 1000;
    const now = new Date();
    if (start.getTime() - now.getTime() < twelveHours) {
      setError("Réservation impossible à moins de 12h du début.");
      setModalOpen(false);
      return;\n    }\n\n    const clash = events.some((ev) => overlaps(new Date(ev.start), new Date(ev.end), start, end));\n    if (clash) {\n      setError("Ce créneau chevauche une autre réservation.");\n      setModalOpen(false);\n      return;\n    }\n\n    const newEvent = {\n      id: crypto.randomUUID(),\n      title: `${name || "Cours"} (${duration} min)`,\n      start: start.toISOString(),\n      end: end.toISOString(),\n      extendedProps: { email, notes },\n    };\n\n    setEvents((prev) => [...prev, newEvent]);\n    setModalOpen(false);\n  };\n\n  const handleEventClick = (info) => {\n    const ev = info.event;\n    const ok = confirm(`Supprimer la réservation \\n${ev.title}\\n${new Date(ev.start).toLocaleString()} ?`);\n    if (ok) {\n      setEvents((prev) => prev.filter((e) => e.id !== ev.id));\n    }\n  };\n\n  const headerToolbar = useMemo(() => ({\n    left: "prev,next today",\n    center: "title",\n    right: "dayGridMonth,timeGridWeek,timeGridDay",\n  }), []);\n\n  return (\n    <div className="min-h-screen" style={{background: "linear-gradient(to bottom, #fff7ed, #fff1f2)"}}>\n      <div className="max-w-6xl" style={{margin: "0 auto", padding: "24px"}}>\n        <header className="mb-6">\n          <h1 className="text-2xl" style={{fontWeight:700, color: \"#92400e\"}}>Bienvenue sur l'agenda — v1</h1>\n          <p className="text-sm" style={{color: \"#6b7280\"}}>Clique dans le calendrier pour créer une réservation. Stockage local (pas encore de base de données).</p>\n          {error && (\n            <div className="mt-3" style={{borderRadius: \"12px\", background: \"#ffe4e6\", color: \"#9f1239\", padding: \"8px 12px\"}}>{error}</div>\n          )}\n        </header>\n\n        <div style={{borderRadius: \"16px\", background: \"white\", boxShadow: \"0 10px 30px rgba(0,0,0,.06)\", padding: \"12px\"}}>\n          <FullCalendar\n            ref={calendarRef}\n            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}\n            initialView="timeGridWeek"\n            locale="fr"\n            firstDay={1}\n            slotMinTime="08:00:00"\n            slotMaxTime="22:30:00"\n            selectable\n            selectMirror\n            select={handleSelect}\n            events={events}\n            eventClick={handleEventClick}\n            headerToolbar={headerToolbar}\n            height="auto"\n            nowIndicator\n          />\n        </div>\n\n        <footer className="text-xs" style={{color: \"#6b7280\", marginTop: \"16px\"}}>\n          Prochaine étape : connexion à Supabase, rôles (standard/soir/samedi), emails de rappel 24h.\n        </footer>\n      </div>\n\n      <BookingModal\n        open={modalOpen}\n        slotInfo={slotInfo}\n        onClose={() => setModalOpen(false)}\n        onConfirm={handleEventAdd}\n      />\n\n      <style>{`\n        .fc .fc-toolbar-title { color: #92400e; }\n        .fc .fc-button-primary { background: #f59e0b; border: none; }\n        .fc .fc-button-primary:hover { background: #d97706; }\n        .fc .fc-timegrid-slot { height: 2.25rem; }\n      `}</style>\n    </div>\n  );\n}\n