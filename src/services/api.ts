import axios from "axios";

export default axios.create({
  baseURL: "https://backend2-jeif.onrender.com",
  timeout: 8000,
});
