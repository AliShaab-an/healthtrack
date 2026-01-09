import { useState } from "react";

export default function HealthRecordList({
  records,
  onDelete,
  token,
  isLoading,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState(null);
  const [error, setError] = useState("");

  const handleEditClick = (record) => {
    setEditingId(record.id);
    setEditData(record);
    setError("");
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveEdit = async (recordId) => {
    try {
      const response = await fetch(
        `http://localhost:5001/api/health-records/${recordId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            recordType: editData.record_type,
            activityName: editData.activity_name,
            durationMinutes: editData.duration_minutes,
            caloriesBurned: editData.calories_burned,
            heartRate: editData.heart_rate,
            bloodPressure: editData.blood_pressure,
            weightKg: editData.weight_kg,
            notes: editData.notes,
          }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        setError(data.message || "Failed to update record");
        return;
      }

      setEditingId(null);
      setEditData(null);
      // Refresh the records list
      window.location.reload();
    } catch (err) {
      setError(err.message || "Error updating record");
    }
  };

  const handleDelete = async (recordId) => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      try {
        const response = await fetch(
          `http://localhost:5001/api/health-records/${recordId}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          const data = await response.json();
          setError(data.message || "Failed to delete record");
          return;
        }

        onDelete(recordId);
      } catch (err) {
        setError(err.message || "Error deleting record");
      }
    }
  };

  if (records.length === 0) {
    return (
      <p className="text-sm text-slate-500 text-center py-4">
        No health records yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-3 rounded border border-red-200">
          {error}
        </div>
      )}

      {records.map((record) => (
        <div
          key={record.id}
          className="bg-white border border-slate-200 rounded p-4 hover:shadow-md transition"
        >
          {editingId === record.id ? (
            // Edit Mode
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Activity
                  </label>
                  <input
                    type="text"
                    name="activity_name"
                    value={editData.activity_name || ""}
                    onChange={handleEditChange}
                    className="w-full border border-slate-300 rounded px-2 py-1 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Duration (min)
                  </label>
                  <input
                    type="number"
                    name="duration_minutes"
                    value={editData.duration_minutes || ""}
                    onChange={handleEditChange}
                    className="w-full border border-slate-300 rounded px-2 py-1 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Calories
                  </label>
                  <input
                    type="number"
                    name="calories_burned"
                    value={editData.calories_burned || ""}
                    onChange={handleEditChange}
                    className="w-full border border-slate-300 rounded px-2 py-1 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Heart Rate
                  </label>
                  <input
                    type="number"
                    name="heart_rate"
                    value={editData.heart_rate || ""}
                    onChange={handleEditChange}
                    className="w-full border border-slate-300 rounded px-2 py-1 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">
                  Notes
                </label>
                <textarea
                  name="notes"
                  value={editData.notes || ""}
                  onChange={handleEditChange}
                  className="w-full border border-slate-300 rounded px-2 py-1 text-sm"
                  rows="2"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleSaveEdit(record.id)}
                  className="flex-1 bg-green-600 text-white text-sm py-1 rounded hover:bg-green-700"
                >
                  Save
                </button>
                <button
                  onClick={() => setEditingId(null)}
                  className="flex-1 bg-gray-300 text-gray-700 text-sm py-1 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            // View Mode
            <>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="font-semibold text-slate-800">
                    {record.activity_name || `${record.record_type} record`}
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(record.recorded_date).toLocaleDateString()} at{" "}
                    {new Date(record.recorded_date).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
                <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-1 rounded">
                  {record.record_type}
                </span>
              </div>

              {/* Record details grid */}
              <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                {record.duration_minutes && (
                  <div>
                    <span className="text-slate-600">Duration:</span>{" "}
                    <span className="font-medium">
                      {record.duration_minutes} min
                    </span>
                  </div>
                )}
                {record.calories_burned && (
                  <div>
                    <span className="text-slate-600">Calories:</span>{" "}
                    <span className="font-medium">
                      {record.calories_burned} kcal
                    </span>
                  </div>
                )}
                {record.heart_rate && (
                  <div>
                    <span className="text-slate-600">Heart Rate:</span>{" "}
                    <span className="font-medium">{record.heart_rate} bpm</span>
                  </div>
                )}
                {record.blood_pressure && (
                  <div>
                    <span className="text-slate-600">Blood Pressure:</span>{" "}
                    <span className="font-medium">{record.blood_pressure}</span>
                  </div>
                )}
                {record.weight_kg && (
                  <div>
                    <span className="text-slate-600">Weight:</span>{" "}
                    <span className="font-medium">{record.weight_kg} kg</span>
                  </div>
                )}
              </div>

              {record.notes && (
                <p className="text-sm text-slate-600 mb-3 italic">
                  {record.notes}
                </p>
              )}

              {/* Action buttons */}
              <div className="flex gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={() => handleEditClick(record)}
                  className="flex-1 text-sm bg-blue-100 text-blue-700 py-1 rounded hover:bg-blue-200"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(record.id)}
                  disabled={isLoading}
                  className="flex-1 text-sm bg-red-100 text-red-700 py-1 rounded hover:bg-red-200 disabled:bg-gray-100"
                >
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
