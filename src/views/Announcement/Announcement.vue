<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true">
      <div class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要刪除資料?
      </div>
      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="delEvent()">是</button>
        <button class="btn gray l_size" @click="lightBoxSwitch = false">
          否
        </button>
      </div>
    </LightBox>
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="remindLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>
    <div class="tool_box">
      <div class="search_box">
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: searchItem.startDate }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="searchItem.startDate"
              @update:model-value="search"
            >
              <template #input-icon>
                <Svg name="date"></Svg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: searchItem.startDate }"
              >開始時間</b
            >
          </label>
        </div>
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: searchItem.endDate }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="searchItem.endDate"
              @update:model-value="search"
            >
              <template #input-icon>
                <Svg name="date"></Svg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: searchItem.endDate }">結束時間</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input type="text" required v-model.trim="searchItem.text" />
            <b class="title">請輸入關鍵字</b>
          </label>
        </div>
        <a href="javascript:;" class="btn search" @click="search">
          <img src="@/assets/img/icon/search.svg" />
          搜尋
        </a>
      </div>
      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isCreate"
          :to="{ name: 'AnnouncementAdd' }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
        <!-- <a v-if="routeLimit.isExport" href="javascript:;" class="btn green">
          <img src="@/assets/img/icon/export.svg" />
          匯出
        </a> -->
      </div>
    </div>

    <div
      class="table_box"
      :class="{ noDataTable: store.resultAnnouncement.infos?.length == 0 }"
    >
      <table>
        <thead>
          <tr>
            <th class="sort w_120">
              <span
                >公告時間<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('startDate', $event)"
                >
                  <Svg name="sort"></Svg> </a
              ></span>
            </th>
            <th class="sort w_400">
              <span
                >公告標題<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('announcementTitle', $event)"
                >
                  <Svg name="sort"></Svg> </a
              ></span>
            </th>
            <th class="sort w_120">
              <span
                >公告者<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('departmentName', $event)"
                >
                  <Svg name="sort"></Svg> </a
              ></span>
            </th>
            <th class="sort w_120">
              <span
                >下架時間<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('endDate', $event)"
                >
                  <Svg name="sort"></Svg> </a
              ></span>
            </th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(data, id) in store.resultAnnouncement.infos" :key="id">
            <td data-name="公告時間">
              {{
                data.startDate
                  ? dateFactory.dateFormatWithZero(new Date(data.startDate))
                  : ""
              }}
            </td>
            <td data-name="公告標題">
              <span v-show="data.isTop" class="c_out keep">【置頂】</span>
              {{ data.announcementTitle }}
            </td>
            <td data-name="公告者" class="nowrap">{{ data.departmentName }}</td>
            <td data-name="下架時間">
              {{
                data.endDate
                  ? dateFactory.dateFormatWithZero(new Date(data.endDate))
                  : ""
              }}
            </td>
            <td class="from_tools flex_nowrap" :class="`c${amount_list[id]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <router-link
                  v-if="routeLimit.isRead"
                  :to="{
                    name: 'AnnouncementView',
                    params: { announcementId: data.announcementId },
                  }"
                  class="td_green"
                >
                  <Svg name="detail"></Svg>
                  檢視
                </router-link>
                <router-link
                  v-if="routeLimit.isUpdate"
                  :to="{
                    name: 'AnnouncementEdit',
                    params: { announcementId: data.announcementId },
                  }"
                  class="td_brown"
                >
                  <Svg name="edit"></Svg>
                  編輯
                </router-link>
                <a
                  v-if="routeLimit.isDelete"
                  href="javascript:;"
                  class="td_red"
                  @click="showDelRemindEvent(data.announcementId)"
                >
                  <Svg name="remove"></Svg>
                  刪除
                </a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
      v-if="store.resultAnnouncement.infos?.length === 0"
      class="noDataText"
    ></div>

    <Pagination
      v-if="store.resultAnnouncement.totalCount > 0"
      :currentPage="store.getAnnouncementParam.currentPage"
      :pageSize="store.getAnnouncementParam.pageSize"
      :totalCount="store.resultAnnouncement.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Pagination from "@/components/Pagination.vue";
import Svg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { computed } from "@vue/reactivity";
import { routeInfo, dateFactory } from "@/assets/js/common";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { format } from "@/assets/js/common.js";
import { useStoreAnnouncement } from "@/store/announcement";
import { useRouter } from "vue-router";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, Pagination, Svg, LightBox, Datepicker },
  setup() {
    const lightBoxSwitch = ref(false);
    const remindLightBoxSwitch = ref(false);
    const searchItem = ref({
      text: "",
      startDate: "",
      endDate: "",
    });
    const store = useStoreAnnouncement();
    const router = useRouter();
    let delId = null;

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
        ) !== -1
      ) {
        // 判斷即將跳轉過去的路由名稱是否有在白名單內
        sessionStorage.setItem(
          "storeData",
          JSON.stringify(store.getAnnouncementParam)
        );
        // 設置sessionStorage(網頁關掉之後就會自己消失的localStorage)
      } else {
        sessionStorage.removeItem("storeData");
        // 跳轉到非白名單的頁面，移除儲存的搜尋條件
      }
      sessionStorage.removeItem("isReload");
      // 只要畫面一跳轉"isReload"就會被拿掉，重新整理不會觸發這件事
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.$reset();
      const storeData = JSON.parse(sessionStorage.getItem("storeData"));
      if (!sessionStorage.getItem("isReload") && storeData) {
        // 沒有"isReload" & storeData有東西的情況下才會執行
        sessionStorage.setItem("isReload", "set");
        // 設置"isReload"，用來判斷是否重新整理過
        store.getAnnouncementParam = storeData;
        searchItem.value.endDate = storeData.searchEndDate;
        searchItem.value.startDate = storeData.searchStartDate;
        searchItem.value.text = storeData.keyword;
      }
      await store.actionGetAnnouncementAsync();
      const isTopData = []
      store.resultAnnouncement.infos = store.resultAnnouncement.infos.filter((item)=>{
        if(item.isTop){
          isTopData.push(item)
        }else{
          return item
        }
      })
      store.resultAnnouncement.infos = [...isTopData,...store.resultAnnouncement.infos]
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    });

    const closeLightBox = (e) => {
      if (e === true) delData(delIndex);
      lightBoxSwitch.value = false;
    };

    // route limit
    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "Announcement")
    );

    // 動態 c${ 1 ~ 4 } class 加入
    const free_amount = ref();
    const amount_list = ref([]);
    function countFreeAmount(refBind, list) {
      refBind?.map((item) => list.push(item.children.length));
    }

    const search = async (pageChange) => {
      document.querySelector("body").classList.add("loading");
      store.getAnnouncementParam.searchStartDate = searchItem.value.startDate
        ? format(new Date(searchItem.value.startDate))
        : "";
      store.getAnnouncementParam.searchEndDate = searchItem.value.endDate
        ? format(new Date(searchItem.value.endDate))
        : "";
      store.getAnnouncementParam.keyword = searchItem.value.text;
      if (!pageChange) {
        store.getAnnouncementParam.currentPage = 1;
      }

      await store.actionGetAnnouncementAsync();
      const isTopData = []
      store.resultAnnouncement.infos = store.resultAnnouncement.infos.filter((item)=>{
        if(item.isTop){
          isTopData.push(item)
        }else{
          return item
        }
      })
      store.resultAnnouncement.infos = [...isTopData,...store.resultAnnouncement.infos]
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    const pageChange = (goToPage) => {
      store.getAnnouncementParam.currentPage = goToPage;
      search(true);
    };

    const pageSizeChange = (pageSize) => {
      store.getAnnouncementParam.pageSize = pageSize;
      search();
    };

    const showDelRemindEvent = (id) => {
      lightBoxSwitch.value = true;
      store.deleteAnnouncementParam.announcementId = id;
    };

    const delEvent = async () => {
      lightBoxSwitch.value = false;
      document.querySelector("body").classList.add("loading");
      await store.actionDeleteAnnouncementAsync();
      document.querySelector("body").classList.remove("loading");
      store.resultErrorMessage !== ""
        ? (remindLightBoxSwitch.value = true)
        : search();
    };

    // sort -------
    const sort = async (name, event) => {
      document.querySelector("body").classList.add("loading");
      const domClear = () => {
        document.querySelectorAll(".sort").forEach((e) => {
          e.classList.remove("sort_up");
          e.classList.remove("sort_down");
        });
      };

      store.getAnnouncementParam.orderBy = name;

      if (event.target.classList.contains("sort_down")) {
        domClear();
        event.target.classList.add("sort_up");
        store.getAnnouncementParam.isDesc = true;
      } else if (event.target.classList.contains("sort_up")) {
        domClear();

        store.getAnnouncementParam.isDesc = false;
        store.getAnnouncementParam.orderBy = "";
      } else {
        domClear();
        event.target.classList.add("sort_down");
        store.getAnnouncementParam.isDesc = false;
      }

      await store.actionGetAnnouncementAsync();
      const isTopData = []
      store.resultAnnouncement.infos = store.resultAnnouncement.infos.filter((item)=>{
        if(item.isTop){
          isTopData.push(item)
        }else{
          return item
        }
      })
      store.resultAnnouncement.infos = [...isTopData,...store.resultAnnouncement.infos]
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    return {
      lightBoxSwitch,
      routeLimit,
      amount_list,
      free_amount,
      remindLightBoxSwitch,
      searchItem,
      store,
      closeLightBox,
      search,
      format,
      pageChange,
      pageSizeChange,
      showDelRemindEvent,
      delEvent,
      dateFactory,
      sort,
    };
  },
};
</script>
