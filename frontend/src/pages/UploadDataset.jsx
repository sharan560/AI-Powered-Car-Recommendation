import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL, EMBEDDING_MODELS } from "../config/constants";

export default function UploadDataset({ embeddingModel }) {
  const [file, setFile] = useState(null);
  const [previewRows, setPreviewRows] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [responseMsg, setResponseMsg] = useState(null);
  const [targetEmbedding, setTargetEmbedding] = useState(embeddingModel);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      parseAndPreview(selectedFile);
    }
  };

  const parseAndPreview = (selectedFile) => {
    setFile(selectedFile);
    setResponseMsg(null);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const lines = text.split("\n").map(line => line.trim()).filter(Boolean);
      
      if (lines.length > 0) {
        // Parse CSV headers
        const parsedHeaders = lines[0].split(",").map(h => h.replace(/^["']|["']$/g, "").trim());
        setHeaders(parsedHeaders);
        
        // Parse first 5 rows for preview grid
        const parsedRows = [];
        for (let i = 1; i < Math.min(lines.length, 6); i++) {
          const rowVals = lines[i].split(",").map(v => v.replace(/^["']|["']$/g, "").trim());
          parsedRows.push(rowVals);
        }
        setPreviewRows(parsedRows);
      }
    };
    reader.readAsText(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setResponseMsg(null);
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/upload-csv?embedding_model=${targetEmbedding}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );
      
      setResponseMsg({
        type: "success",
        text: response.data.message || "Vector index compiled successfully!"
      });
      setFile(null);
      setPreviewRows([]);
      setHeaders([]);
    } catch (err) {
      console.error("Vector index build failed:", err);
      setResponseMsg({
        type: "error",
        text: err.response?.data?.detail || "Vector index generation failed."
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Upload Wizard Instructions */}
      <section className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h2 className="text-xl font-bold font-display text-white">📁 Vector Database Ingestion Wizard</h2>
        <p className="text-sm font-sans text-slate-400 leading-relaxed">
          Ingest your custom automotive catalog. To prevent ingestion schema failures, ensure your uploaded CSV 
          dataset contains these exact columns:
        </p>
        <div className="flex flex-wrap gap-2 text-[10px] font-mono font-bold text-cyan-400">
          {["Car Name", "Brand", "Price", "Top Speed", "Performance", "Comfort", "Luxury", "Mileage", "Fuel Type", "Horsepower"].map((col) => (
            <span key={col} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
              {col}
            </span>
          ))}
        </div>
      </section>

      {/* Target Ingest Configurations */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Upload file Drag Zone */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 flex flex-col items-center justify-center border-dashed border-slate-700/60 h-64 text-center cursor-pointer hover:border-cyan-500/65 transition-colors relative group">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            disabled={uploading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <span className="text-4xl mb-4 group-hover:scale-110 transition-transform">📂</span>
          <h3 className="text-sm font-bold text-white mb-2">Drag and drop your CSV dataset here</h3>
          <p className="text-xs text-slate-500">Supports standard comma-delimited .csv files</p>
          {file && (
            <span className="mt-4 px-3 py-1 bg-cyan-950/40 border border-cyan-800/50 text-cyan-400 text-xs font-semibold rounded-lg">
              📄 Active File: {file.name}
            </span>
          )}
        </div>

        {/* Collection Selector & Sync Controls */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider">Ingest Target Database</h3>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400">Embedding Pipeline Scope</label>
              <select
                value={targetEmbedding}
                onChange={(e) => setTargetEmbedding(e.target.value)}
                className="w-full bg-[#080c14] border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-xs text-slate-100 font-sans"
              >
                {EMBEDDING_MODELS.map((emb) => (
                  <option key={emb.id} value={emb.id}>
                    {emb.name}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500 leading-normal">
                Generates coordinates matching this model. Ensure searches use the exact same model collection.
              </p>
            </div>
          </div>

          <button
            onClick={handleUpload}
            disabled={uploading || !file}
            className="w-full bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-bold py-4 rounded-xl shadow-cyan-glow hover:scale-[1.01] transition-all text-xs uppercase tracking-wider disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            <span>{uploading ? "Generating Vectors & Indexing..." : "Start Database Vectorization"}</span>
          </button>
        </div>
      </section>

      {/* Response Alert Message */}
      {responseMsg && (
        <section className={`p-4 rounded-xl text-xs font-sans border ${
          responseMsg.type === "success" 
            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
            : "bg-rose-500/10 border-rose-500/30 text-rose-400"
        }`}>
          {responseMsg.type === "success" ? "✅" : "🚨"} {responseMsg.text}
        </section>
      )}

      {/* Grid preview block */}
      {previewRows.length > 0 && (
        <section className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden">
          <div className="p-4 border-b border-slate-800/80 bg-slate-900/10 flex justify-between items-center">
            <h3 className="text-xs font-bold font-display text-white uppercase tracking-wider">CSV Data Grid Preview (First 5 Rows)</h3>
            <span className="text-[10px] font-mono text-cyan-400">Check schema headers before vector indexing</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-[11px] text-slate-400">
              <thead>
                <tr className="bg-slate-900/40 border-b border-slate-800 font-bold uppercase text-[10px] text-slate-300">
                  {headers.map((h, i) => (
                    <th key={i} className="p-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {previewRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-900/15">
                    {row.map((val, cIdx) => (
                      <td key={cIdx} className="p-3 max-w-xs truncate text-slate-300">{val}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
