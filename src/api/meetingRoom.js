import axios from "axios";

export const apiGetMeetingRoomListAsync = (param) => {
  return axios.get("/MeetingRooms", {
    params: {
      Status: param.status,
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
    }
  });
};

export const apiGetMeetingRoomAsync = (id) => {
  return axios.get(`/MeetingRooms/${id}`);
}

export const apiPostMeetingRoomAsync = (param) => {
  return axios.post("/MeetingRooms", param);
}

export const apiPutMeetingRoomAsync = (param) => {
  return axios.put("/MeetingRooms", param);
}

export const apiPutMeetingRoomStatusAsync = (id) => {
  return axios.delete(`/MeetingRooms/${id}`);
}
