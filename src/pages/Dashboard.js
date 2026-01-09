import { useState, useEffect } from "react";
import HealthRecordForm from "../components/HealthRecordForm";
import HealthRecordList from "../components/HealthRecordList";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [records, setRecords] = useState([]);
  const [exerciseRecords, setExerciseRecords] = useState([]);
  const [measurementRecords, setMeasurementRecords] = useState([]);
  const [symptomRecords, setSymptomRecords] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Check if user is logged in
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      fetchRecords(savedToken);
    }
  }, []);

  // Fetch health records from backend
  const fetchRecords = async (authToken) => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5001/api/health-records", {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch records");
      }

      const data = await response.json();
      const allRecords = data.data.records;
      setRecords(allRecords);

      // Filter by type
      setExerciseRecords(
        allRecords.filter((r) => r.record_type === "exercise")
      );
      setMeasurementRecords(
        allRecords.filter((r) => r.record_type === "measurement")
      );
      setSymptomRecords(allRecords.filter((r) => r.record_type === "symptom"));
    } catch (err) {
      setError(err.message || "Error loading records");
    } finally {
      setLoading(false);
    }
  };

  const handleAddRecord = (newRecord) => {
    setRecords([newRecord, ...records]);

    // Update filtered lists
    if (newRecord.record_type === "exercise") {
      setExerciseRecords([newRecord, ...exerciseRecords]);
    } else if (newRecord.record_type === "measurement") {
      setMeasurementRecords([newRecord, ...measurementRecords]);
    } else if (newRecord.record_type === "symptom") {
      setSymptomRecords([newRecord, ...symptomRecords]);
    }

    setShowForm(false);
  };

  const handleDeleteRecord = (recordId) => {
    setRecords(records.filter((r) => r.id !== recordId));
    setExerciseRecords(exerciseRecords.filter((r) => r.id !== recordId));
    setMeasurementRecords(measurementRecords.filter((r) => r.id !== recordId));
    setSymptomRecords(symptomRecords.filter((r) => r.id !== recordId));
  };

  if (!token || !user) {
    return (
      <section className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <h2 className="text-xl font-semibold text-yellow-900 mb-2">
            Please Log In
          </h2>
          <p className="text-yellow-800">
            You need to log in or register to access the dashboard. Please go to
            the home page and sign in.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          Welcome, {user.firstName}! 👋
        </h1>
        <p className="text-slate-600">
          Manage your health records and track your wellness journey
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      )}

      {/* Add Record Button */}
      {!showForm && (
        <div className="mb-6">
          <button
            onClick={() => setShowForm(true)}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-medium"
          >
            + Add New Record
          </button>
        </div>
      )}

      {/* Add Record Form */}
      {showForm && (
        <div className="mb-8">
          <HealthRecordForm
            onAdd={handleAddRecord}
            onCancel={() => setShowForm(false)}
            token={token}
            isLoading={loading}
          />
        </div>
      )}

      {/* Records Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-blue-700">
            {records.length}
          </div>
          <div className="text-sm text-blue-600">Total Records</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-green-700">
            {exerciseRecords.length}
          </div>
          <div className="text-sm text-green-600">Exercises</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-purple-700">
            {measurementRecords.length}
          </div>
          <div className="text-sm text-purple-600">Measurements</div>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-orange-700">
            {symptomRecords.length}
          </div>
          <div className="text-sm text-orange-600">Symptoms</div>
        </div>
      </div>

      {/* Records by Type */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Exercises */}
        <div className="bg-white border border-green-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-xl mb-4 flex items-center">
            <span className="bg-green-100 text-green-700 rounded-full w-8 h-8 flex items-center justify-center mr-2 text-sm">
              💪
            </span>
            Exercises
          </h2>
          <div className="max-h-96 overflow-y-auto">
            <HealthRecordList
              records={exerciseRecords}
              onDelete={handleDeleteRecord}
              token={token}
              isLoading={loading}
            />
          </div>
        </div>

        {/* Measurements */}
        <div className="bg-white border border-purple-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-xl mb-4 flex items-center">
            <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center mr-2 text-sm">
              📊
            </span>
            Measurements
          </h2>
          <div className="max-h-96 overflow-y-auto">
            <HealthRecordList
              records={measurementRecords}
              onDelete={handleDeleteRecord}
              token={token}
              isLoading={loading}
            />
          </div>
        </div>

        {/* Symptoms */}
        <div className="bg-white border border-orange-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-xl mb-4 flex items-center">
            <span className="bg-orange-100 text-orange-700 rounded-full w-8 h-8 flex items-center justify-center mr-2 text-sm">
              🏥
            </span>
            Symptoms
          </h2>
          <div className="max-h-96 overflow-y-auto">
            <HealthRecordList
              records={symptomRecords}
              onDelete={handleDeleteRecord}
              token={token}
              isLoading={loading}
            />
          </div>
        </div>
      </div>

      {/* Empty State */}
      {records.length === 0 && !showForm && (
        <div className="mt-8 text-center">
          <p className="text-slate-500 mb-4">
            No records yet. Start tracking your health!
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Create Your First Record
          </button>
        </div>
      )}
    </section>
  );
}
