<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { ref, onMounted, onUnmounted, watch } from "vue";
import { computed } from "@vue/reactivity";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import { useStoreMeetingRoom } from "@/store/meetingRoom";
import { storeToRefs } from "pinia";
import { useRoute, useRouter } from "vue-router";

defineProps({ title: String });

let userData = ref(null);
const store = useStoreMeetingRoom();
const { 
	resultMeetingRoom,
	param_putMeetingRoom : paramPut,
	resultPut,
} = storeToRefs(store);
const { actionGetMeetingRoom, actionPutMeetingRoom, initMeetingRoomParam } = store;

const router = useRouter();
const route = useRoute();

onUnmounted(() => {
	// 該事件在跳轉時執行
	const whitelist = ["MeetingList", "MeetingAdd", "MeetingView"];
	// 設置白名單，訪問以下的名稱就可以保留搜尋條件
	if (
		whitelist.indexOf(router.options.history.state.current.split("/")[1]) === -1
	) {
		sessionStorage.removeItem("storeData");
		// 跳轉到非白名單的頁面，移除儲存的搜尋條件
	}

	initMeetingRoomParam();
});

onMounted(async () => {
	document.querySelector("body").classList.add("loading");
	userData.value = JSON.parse(localStorage.getItem("erpUserInfo"));

	// param_put.value.meetingRoomId = parseInt(route.params.itemId);
	await actionGetMeetingRoom(parseInt(route.params.itemId));
	paramPut.value.meetingRoomId = resultMeetingRoom.value.meetingRoomId;
	paramPut.value.meetingRoomName = resultMeetingRoom.value.meetingRoomName;
	
	document.querySelector("body").classList.remove("loading");
});

// vee-validate
const schema = computed(() => {
  return Yup.object().shape({
		meetingRoomName: Yup.string()
		.required("此為必填欄位")
	});
})

const illegalName = ref(false);
watch(() => paramPut.value.meetingRoomName, (newVal) => {
	illegalName.value = false;
});

const formSubmit = async () => {
	document.querySelector("body").classList.add("loading");
	await actionPutMeetingRoom();
	document.querySelector("body").classList.remove("loading");

	if( resultPut.value.status ) {
			router.push({ name: "MeetingRoomList" });
		} else {
			illegalName.value = true;
		}
};

const onInvalidSubmit = ({ values, errors, results }) => {
};
</script>

<template>
	<div class="content_box">
		<UserInformation />
		<p class="out_title">{{ title }}</p>

		<Form
			class="content_main"
			id="meetingRoom_form"
			name="meetingRoom_form"
			@submit="formSubmit"
			@invalid-submit="onInvalidSubmit"
			:validation-schema="schema"
			v-slot="{ errors }"
			autocomplete="off"
		>
			<div class="label_form">
				<!-- 會議室 -->
				<div class="row_type">
					<div class="row_title d_rwd_none">*會議室名稱</div>
					<div class="row_content">
						<div class="text_box" :class="{ type_red: errors.meetingRoomName || illegalName }">
							<label class="text_main">
								<Field
									type="text"
									required
									v-model.trim="paramPut.meetingRoomName"
									name="meetingRoomName"
								/>
								<b class="title">會議室名稱</b>
							</label>
							<span v-show="errors.meetingRoomName" class="remind_text">
								{{ errors.meetingRoomName }}
							</span>
							<span v-show="illegalName" class="remind_text">
								會議室名稱重覆
							</span>
						</div>
					</div>
				</div>
			</div>
		</Form>

		<div class="btn_box jcc">
			<button
				type="submit"
				form="meetingRoom_form"
				class="btn yellow img_w16 l_size"
			>
				<ShowSvg name="send" />送出
			</button>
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