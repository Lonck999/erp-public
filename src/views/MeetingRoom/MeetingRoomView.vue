<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { ref, onMounted, onUnmounted } from "vue";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { useStoreMeetingRoom } from "@/store/meetingRoom";
import { storeToRefs } from "pinia";
import { useRoute, useRouter } from "vue-router";

defineProps({ title: String });

let userData = ref(null);
const store = useStoreMeetingRoom();
const { 
		resultMeetingRoom,
	} = storeToRefs(store);
const { actionGetMeetingRoom } = store;

const router = useRouter();
const route = useRoute();

onUnmounted(() => {
	// 該事件在跳轉時執行
	const whitelist = ["MeetingRoomList", "MeetingRoomAdd", "MeetingRoomView", "MeetingRoomEdit"];
	// 設置白名單，訪問以下的名稱就可以保留搜尋條件
	if (
		whitelist.indexOf(router.options.history.state.current.split("/")[1]) === -1
	) {
		sessionStorage.removeItem("storeData");
		// 跳轉到非白名單的頁面，移除儲存的搜尋條件
	}
});

onMounted(async () => {
	document.querySelector("body").classList.add("loading");
	
	userData.value = JSON.parse(localStorage.getItem("erpUserInfo"));

	actionGetMeetingRoom(parseInt(route.params.itemId));

	document.querySelector("body").classList.remove("loading");
});



</script>

<template>
	<div class="content_box">
		<UserInformation />
		<p class="out_title">{{ title }}</p>

		<div
			class="content_main stop_event_row_content"
			id="meetingRoom_form"
			name="meetingRoom_form"
			autocomplete="off"
		>
			<div class="label_form">
				<!-- 會議室 -->
				<div class="row_type">
					<div class="row_title d_rwd_none">*會議室名稱</div>
					<div class="row_content">
						<div class="text_box">
							<label class="text_main">
								<input
									type="text"
									required
									v-model.trim="resultMeetingRoom.meetingRoomName"
									name="meetingRoomName"
								/>
								<b class="title">會議室名稱</b>
							</label>
						</div>
					</div>
				</div>

			</div>
		</div>

		<div class="btn_box jcc">
			<router-link
				:to="{
					name: 'MeetingRoomList',
				}"
				class="btn gray l_size"
			>
				<img src="@/assets/img/icon/turn-back.svg" />
				返回列表
			</router-link>
		</div>
	</div>
</template>

<style lang="scss" scoped>
</style>