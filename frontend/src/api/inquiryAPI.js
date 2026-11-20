
import API from "../service/app";


export const createInquiry = async (title, content) => {
  const res = await API.post("/inquiries", {
    title,
    content
  });

  return res.data;
};


export const getMyInquiries = async () => {
  const res = await API.get("/inquiries/me");

  return res.data;
};


export const getMyInquiryDetail = async (id) => {
  const res = await API.get(`/inquiries/${id}`);

  return res.data;
};
