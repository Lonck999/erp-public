<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>

    <div class="content_main mt_0">
      <div class="announcement">
        <p class="announcement_title">
          <span class="c_out" v-show="store.resultAnnouncement.info.isTop"
            >【置頂】</span
          >
          {{ store.resultAnnouncement.info.announcementTitle }}
        </p>
        <ul class="announcement_info">
          <li>公告者：{{ store.resultAnnouncement.info.departmentName }}</li>
          <li v-show="store.resultAnnouncement.info.startDate">
            公告日期：{{
              format(new Date(store.resultAnnouncement.info.startDate))
            }}
          </li>
          <li v-show="store.resultAnnouncement.info.endDate">
            下架時間：{{
              format(new Date(store.resultAnnouncement.info.endDate))
            }}
          </li>
        </ul>
        <div
          v-html="store.resultAnnouncement.info.announcementContent"
          class="announcement_content"
        ></div>
        <template v-if="store.resultAnnouncement.info.files?.length > 0">
          <p class="announcement_files_title">附檔下載</p>
          <div class="announcement_files">
            <template
              v-for="(item, id) in store.resultAnnouncement.info.files"
              :key="id"
            >
              <template v-if="checkFile(item.fileName) === 'img'">
                <a :href="item.filePath" target="_blank">
                  <ShowSvg name="download_file" />
                  {{ item.fileName }}</a
                >
              </template>
              <template v-else-if="checkFile(item.fileName) === 'txt'">
                <a href="javascript:;" @click="showTxtEvent(item.filePath,item.fileName)">
                  <ShowSvg name="download_file" />
                  {{ item.fileName }}</a
                >
              </template>
              <template v-else>
                <a :href="item.filePath" target="_blank">
                  <ShowSvg name="download_file" />
                  {{ item.fileName }}</a
                >
              </template>
            </template>
          </div>
        </template>
      </div>
    </div>

    <div class="btn_box jcc">
      <a href="javascript:;" class="btn gray l_size" @click="$router.go(-1)">
        <img src="@/assets/img/icon/turn-back.svg" />
        {{ backStage ? "返回首頁" : "返回列表" }}
      </a>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { format, getBase64, getFile } from "@/assets/js/common.js";
import { useStoreAnnouncement } from "@/store/announcement";
import { useRoute, useRouter } from "vue-router";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    ShowSvg,
    LightBox,
  },
  setup() {
    const store = useStoreAnnouncement();
    const route = useRoute();
    const router = useRouter();
    const backStage = ref(false);

    onUnmounted(() => {
      // 該事件在跳轉時執行
      const whitelist = [
        "Announcement",
        "AnnouncementAdd",
        "AnnouncementEdit",
        "AnnouncementView",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          router.options.history.state.current.split("/")[1]
        ) === -1
      ) {
        sessionStorage.removeItem("storeData");
        // 跳轉到非白名單的頁面，移除儲存的搜尋條件
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      backStage.value =
        router.options.history.state.back === "/Index" ? true : false;
      store.$reset();
      // 讀取公告資料
      store.getAnnouncementParam.announcementId = parseInt(
        route.params.announcementId
      );
      await store.actionGetAnnouncementAsync();
      document.querySelector("body").classList.remove("loading");
    });

    const checkFile = (url) => {
      const isImgJudge = ["png", "jpg", "jpeg", "gif"];
      const fileName = url.split(".")[url.split(".").length - 1];
      return isImgJudge.includes(fileName)
        ? "img"
        : fileName === "txt"
        ? "txt"
        : "";
    };

    const showTxtEvent = (url,name) => {
      fetch(url)
        .then((response) => response.blob())
        .then((blob) => {
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = name;
          link.click();
        })
    };

    return {
      store,
      backStage,
      format,
      getFile,
      checkFile,
      showTxtEvent,
    };
  },
};
</script>

<style src="@/assets/scss/vue-quill.snow.css"></style>
