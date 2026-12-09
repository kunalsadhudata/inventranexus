import axios from "axios";

const API = axios.create({
  baseURL: "https://inventranexus-api.onrender.com/api",
});

export default API;