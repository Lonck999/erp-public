import { defineStore } from "pinia";
import { ref } from "vue";
import { apiMeeting } from "@/api";
import { useCloned } from "@vueuse/core";
import dayjs from "dayjs";

export const useStoreMeeting = defineStore("useStoreMeeting", () => {
  // get ------------------------------------------------------------
	// 租借會議室 - 列表查詢
	const init_param_getMeetingList = {
		rentOffDate: "", // "2024-06-25T02:18:25.811"
		meetingRoomId: null,
		rentApplyStatus: null, // null:全部 "01":申請中 "02":同意 "03":駁回
		isPage: true,
		currentPage: 1,
		pageSize: 10,
		orderBy: "",
		isDesc: null,
		rentPurpose: null,
	}
	const { cloned: param_getMeetingList, sync: initParamGetMeetingList } = useCloned(
		init_param_getMeetingList
	);
	const actionGetMeetingList = async (params = param_getMeetingList.value) => {
		try {
			const { data } = await apiMeeting.apiGetMeetingListAsync(params);
			resultMeetingList.value = data;
		} catch (error) {
			
		}
  }

	// 會議室租借 - 列表查詢結果
	const resultMeetingList = ref({
		infos: [],
		totalCount: null,
	})

	// 會議室租借 - 項目查詢
	const actionGetMeeting = async (id) => {
		try {
			const { data } = await apiMeeting.apiGetMeetingAsync(id);
			resultMeeting.value = data.info;
		} catch (error) {
			
		}
	}

	// 會議室租借 - 註銷項目查詢
	const actionGetCancelMeeting = async (id) => {
		try {
			const { data } = await apiMeeting.apiGetMeetingCancelApplyDetailAsync(id);
			resultMeetingCancelApplyDetail.value = data.info;
		} catch (error) {
			
		}
	}

	// 會議室租借 - 項目查詢結果
	const resultMeeting = ref({
		rentMeetingRoomApplyId: null,
		meetingRoomId: null,
		meetingRoomName: "",
		rentPurpose: "",
		rentPurposeName: "",
		rentStartTime: "", // ISO 8601
		rentEndTime: "", // ISO 8601
		applyRemark: "",
		isComfirm: null,
		rentApplyStatusName: "",
		isApprove: null,
		rentWorkflowItemDetails: null,
	})

	//會議室租借 - 註銷項目查詢結果
	const resultMeetingCancelApplyDetail = ref({})

	// 會議室租借日曆
	const init_param_getMeetingConsoleView = {
		searchYear: new Date().getFullYear(),
		searchMonth: new Date().getMonth() + 1,
	}
	const { cloned: param_getMeetingConsoleView, sync: initParamGetMeetingConsoleView } = useCloned(
		init_param_getMeetingConsoleView
	);
	const actionGetMeetingConsoleView = async (params = param_getMeetingConsoleView.value) => {
		try {
			const { data } = await apiMeeting.apiGetMeetingConsoleViewAsync(params);

			if (data.infos && data.infos.length > 0) {
				data.infos.forEach(item => {
					resultMeetingConsoleView.value.push({
						start: dayjs(item.rentStartTime).format("YYYY-MM-DD HH:mm"),
						end: dayjs(item.rentEndTime).format("YYYY-MM-DD HH:mm"),
						applyEmployeeId: item.applyEmployeeId,
						applyName: item.applyName,
						rentDate: dayjs(item.rentStartTime).format("YYYY-MM-DD"),
						rentTime: `${dayjs(item.rentStartTime).format("HH:mm")}-${dayjs(item.rentEndTime).format("HH:mm")}`,
						meetingRoomName: item.meetingRoomName,
						class: 'meeting',
					})
				});
			} else {
				resultMeetingConsoleView.value = [];
			}

		} catch (error) {
			
		}
	}

	const resultMeetingConsoleView = ref([]);

	// format in infos
	// {
	// 	applyEmployeeId: 8,
	// 	applyName: "鄒莉莉",
	// 	rentStartTime: "2024-06-25T02:18:25.811",
	// 	rentEndTime: "2024-06-25T02:18:25.811",
	// 	meetingRoomName: "10F-1"
	// }

	// post -----------------------------------------------------------
	// 會議室租借 - 新增申請
	const init_param_postMeeting = {
		meetingRoomId: null,
		rentStartTime: "",
		rentEndTime: "",
		applyRemark: "",
		rentPurpose: "01",
	}
	const { cloned: param_postMeeting, sync: initParamPostMeeting } = useCloned(
		init_param_postMeeting
	);
	const actionPostMeeting = async (param = param_postMeeting.value) => {
		try {
			await apiMeeting.apiPostMeetingAsync(param);
		} catch (error) {
			
		}
  }

	// 會議室租借 - 租借註銷
	const actionDeleteRejectMeeting = async (params) => {
		try {
			await apiMeeting.apiPostMeetingCancelApplyAsync(params);
		} catch (error) {
			
		}
	}

	// delete ---------------------------------------------------------
	// 會議室租借 - 取消租借
	const actionDeleteMeeting = async (id) => {
		try {
			await apiMeeting.apiDeleteMeetingAsync(id);
		} catch (error) {
			
		}
	}

	return {
		param_getMeetingList,
		param_postMeeting,
		resultMeetingList,
		resultMeeting,
		resultMeetingConsoleView,
		param_getMeetingConsoleView,
		resultMeetingCancelApplyDetail,

		actionGetMeetingList,
		actionGetMeeting,
		actionPostMeeting,
		actionGetMeetingConsoleView,
		actionDeleteMeeting,
		actionDeleteRejectMeeting,
		actionGetCancelMeeting,
		
		initParamGetMeetingList,
		initParamPostMeeting,
	};
});
