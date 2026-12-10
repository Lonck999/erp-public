import axios from "axios";

export const apiGetMeetingListAsync = (param) => {
  return axios.get("/RentMeetingRoomApplies", {
    params: {
      RentOffDate: param.rentOffDate,
      MeetingRoomId: param.meetingRoomId,
      RentPurpose: param.rentPurpose,
      RentApplyStatus: param.rentApplyStatus,
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
    }
  });
};

export const apiGetMeetingConsoleViewAsync = (param) => {
  return axios.get("/RentMeetingRoomApplies/getRentMeetingRoomCalendarAsync", {
    params: {
      Year: param.searchYear,
      Month: param.searchMonth,
    }
  });
};

export const apiGetMeetingAsync = (id) => {
  return axios.get(`/RentMeetingRoomApplies/${id}`);
}

export const apiPostMeetingAsync = (param) => {
  return axios.post("/RentMeetingRoomApplies", param);
}

// 取消申請
export const apiDeleteMeetingAsync = (id) => {
  return axios.delete(`/RentMeetingRoomApplies/${id}`);
}

// 註銷申請
export const apiPostMeetingCancelApplyAsync = (param) => {
  return axios.post("/RentMeetingRoomApplies/cancelRentMeetingRoomApplyAsync", param);
}

export const apiGetMeetingCancelApplyDetailAsync = (id) => {
  return axios.get("/RentMeetingRoomApplies/cancelRentMeetingRoomDetailAsync", {
    params: {
      cancelRentMeetingRoomApplyId: id,
    }
  });
}

