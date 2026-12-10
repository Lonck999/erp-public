import { defineStore } from "pinia";
import { ref } from "vue";
import { apiMeetingRoom } from "@/api";
import { useCloned } from "@vueuse/core";

export const useStoreMeetingRoom = defineStore("useStoreMeetingRoom", () => {
  // get ------------------------------------------------------------
	// 會議室管理 - 取得列表
	const init_param_getMeetingRoomList = {
		status: null,
		isPage: true,
		currentPage: 1,
		pageSize: 10,
		orderBy: "",
		isDesc: null,
	}
	const { cloned: param_getMeetingRoomList, sync: initParamGetMeetingRoomList } = useCloned(
		init_param_getMeetingRoomList
	);
	const actionGetMeetingRoomList = async (param) => {
		try {
			const { data } = await apiMeetingRoom.apiGetMeetingRoomListAsync(param = param_getMeetingRoomList.value);
			resultMeetingRoomList.value = data;
		} catch (error) {
		}
	}
	const resultMeetingRoomList = ref({
		infos: [],
		totalCount: null,
	});

	// 會議室管理 - 會議室查詢
	const actionGetMeetingRoom = async (id) => {
		const { data } = await apiMeetingRoom.apiGetMeetingRoomAsync(id);
		resultMeetingRoom.value = data.info;
	}
	const resultMeetingRoom = ref({
		meetingRoomId: null,
		meetingRoomName: "",
		status: null,
	})

	// post -----------------------------------------------------------
	// 會議室管理 - 新增
	const init_param_postMeetingRoom = {
		meetingRoomName: "",
	};

	const { cloned: param_postMeetingRoom, sync: initParamPostMeetingRoom } = useCloned(
		init_param_postMeetingRoom
	);
  const actionPostMeetingRoom = async (param = param_postMeetingRoom.value) => {
		try {
			const { data } = await apiMeetingRoom.apiPostMeetingRoomAsync(param);
			resultPost.value = data;
		} catch (error) {
			
		}
  }
	const resultPost = ref({})

	// put ------------------------------------------------------------
	// 會議室管理 - 編輯
	const init_param_putMeetingRoom = {
		meetingRoomId: null,
		meetingRoomName: "",
	}
	const { cloned: param_putMeetingRoom, sync: initParamPutMeetingRoom } = useCloned(init_param_putMeetingRoom);

	const actionPutMeetingRoom = async (param) => {
		try {
			const { data } = await apiMeetingRoom.apiPutMeetingRoomAsync(param = param_putMeetingRoom.value);
			resultPut.value = data;
		} catch (error) {
			
		}
	}

	const resultPut = ref({})

	// delete ---------------------------------------------------------
	// 會議室管理 - 變更會議室啟用/停用狀態
	const actionPostMeetingRoomStatus = async (id) => {
		try {
			await apiMeetingRoom.apiPutMeetingRoomStatusAsync(id);
		} catch (error) {
			
		}
	}

	// reset -----
	const initMeetingRoomParam = () => {
		initParamGetMeetingRoomList();
		initParamPostMeetingRoom();
		initParamPutMeetingRoom();
	}

	return {
		param_postMeetingRoom,
		param_putMeetingRoom,
		param_getMeetingRoomList,
		resultMeetingRoom,
		resultMeetingRoomList,
		resultPost,
		resultPut,
		
		actionGetMeetingRoom,
		actionPostMeetingRoom,
		actionPutMeetingRoom,
		actionGetMeetingRoomList,
		actionPostMeetingRoomStatus,

		initMeetingRoomParam,
	};
});
