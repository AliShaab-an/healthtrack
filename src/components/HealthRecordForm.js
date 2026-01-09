import { useState } from "react";

export default function HealthRecordForm({
  onAdd,
  onCancel,
  token,
  isLoading,
}) {
  const [formData, setFormData] = useState({
    recordType: "exercise",
    activityName: "",
    durationMinutes: "",
    caloriesBurned: "",
    heartRate: "",
    bloodPressure: "",
    weightKg: "",
    notes: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (!formData.recordType) {
        setError("Please select a record type");
        return;
      }

      const response = await fetch("http://localhost:5001/api/health-records", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          recordType: formData.recordType,
          activityName: formData.activityName || undefined,
          durationMinutes: formData.durationMinutes
            ? parseInt(formData.durationMinutes)
            : undefined,
          caloriesBurned: formData.caloriesBurned
            ? parseInt(formData.caloriesBurned)
            : undefined,
          heartRate: formData.heartRate
            ? parseInt(formData.heartRate)
            : undefined,
          bloodPressure: formData.bloodPressure || undefined,
          weightKg: formData.weightKg
            ? parseFloat(formData.weightKg)
            : undefined,
          notes: formData.notes || undefined,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.message || "Failed to create health record");
        return;
      }

      const data = await response.json();
      onAdd(data.data.record);

      // Reset form
      setFormData({
        recordType: "exercise",
        activityName: "",
        durationMinutes: "",
        caloriesBurned: "",
        heartRate: "",
        bloodPressure: "",
        weightKg: "",
        notes: "",
      });
    } catch (err) {
      setError(err.message || "Error creating record");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 bg-white p-4 rounded-lg border border-slate-200"
    >
      {error && <div className="text-red-600 text-sm font-medium">{error}</div>}

      {/* Record Type */}
      <div>
        <label className="block text-sm font-medium mb-1">Record Type *</label>
        <select
          name="recordType"
          value={formData.recordType}
          onChange={handleChange}
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="exercise">Exercise</option>
          <option value="measurement">Measurement</option>
          <option value="symptom">Symptom</option>
        </select>
      </div>

      {/* Activity Name */}
      <div>
        <label className="block text-sm font-medium mb-1">Activity Name</label>
        <input
          type="text"
          name="activityName"
          value={formData.activityName}
          onChange={handleChange}
          placeholder="e.g., Running, Weight Check, Headache"
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {/* Duration Minutes */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Duration (minutes)
        </label>
        <input
          type="number"
          name="durationMinutes"
          value={formData.durationMinutes}
          onChange={handleChange}
          min="0"
          placeholder="e.g., 30"
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {/* Calories Burned */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Calories Burned
        </label>
        <input
          type="number"
          name="caloriesBurned"
          value={formData.caloriesBurned}
          onChange={handleChange}
          min="0"
          placeholder="e.g., 300"
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {/* Heart Rate */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Heart Rate (bpm)
        </label>
        <input
          type="number"
          name="heartRate"
          value={formData.heartRate}
          onChange={handleChange}
          min="30"
          max="250"
          placeholder="e.g., 72"
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {/* Blood Pressure */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Blood Pressure (120/80)
        </label>
        <input
          type="text"
          name="bloodPressure"
          value={formData.bloodPressure}
          onChange={handleChange}
          placeholder="e.g., 120/80"
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {/* Weight */}
      <div>
        <label className="block text-sm font-medium mb-1">Weight (kg)</label>
        <input
          type="number"
          name="weightKg"
          value={formData.weightKg}
          onChange={handleChange}
          step="0.1"
          min="20"
          max="500"
          placeholder="e.g., 70.5"
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium mb-1">Notes</label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Any additional notes..."
          rows="3"
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isLoading ? "Saving..." : "Save Record"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
