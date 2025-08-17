import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api/v1"; // adjust your FastAPI port

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});


export const getRoot = async () => {
  const res = await apiClient.get("/");
  return res.data;
};

export const transcribeUrl = async (url: string) => {
  const res = await apiClient.post("/transcribe", { url });
  return res.data;
};
