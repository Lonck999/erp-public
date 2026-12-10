<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Pagination from "@/components/Pagination.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { routeInfo, dateFactory } from "@/assets/js/common";
import { useStoreDealerContract } from "@/store/dealerContract";
import { useRoute, useRouter } from "vue-router";

const props = defineProps({
  title: {
    type: String,
  },
});

const lightBoxSwitch = ref(false);
const remindLightBoxSwitch = ref(false);
const store = useStoreDealerContract();
const router = useRouter();
const route = useRoute();

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = [
    "DealerManagementList",
    "DealerManagementEdit",
    "DealerManagementAdd",
    "ContractManagementList",
    "ContractManagementEdit",
    "ContractManagementAdd",
  ];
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
  store.$reset();

  store.getDealerContractParam.DealerId = parseInt(route.params.dealerId);
  await store.actionGetDealerContractAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
});

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}

const pageChange = (goToPage) => {
  store.getDealerContractParam.CurrentPage = goToPage;
  search(true);
};

const pageSizeChange = (pageSize) => {
  store.getDealerContractParam.PageSize = pageSize;
  search();
};

const search = async (pageChange) => {
  document.querySelector("body").classList.add("loading");
  if (!pageChange) {
    store.getDealerContractParam.CurrentPage = 1;
  }

  await store.actionGetDealerContractAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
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

  store.getDealerContractParam.OrderBy = name;

  if (event.target.classList.contains("sort_down")) {
    domClear();
    event.target.classList.add("sort_up");
    store.getDealerContractParam.IsDesc = true;
  } else if (event.target.classList.contains("sort_up")) {
    domClear();

    store.getDealerContractParam.IsDesc = false;
    store.getDealerContractParam.OrderBy = "";
  } else {
    domClear();
    event.target.classList.add("sort_down");
    store.getDealerContractParam.IsDesc = false;
  }

  await store.actionGetDealerContractAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const removeEvent = async (id) => {
  store.deleteDealerContractParam.dealerContractId = id;
  lightBoxSwitch.value = true;
};

const removeEventAsync = async () => {
  lightBoxSwitch.value = false;
  document.querySelector("body").classList.add("loading");
  await store.actionDeleteDealerContractAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  } else {
    await store.actionGetDealerContractAsync();
    if (store.resultErrorMessage !== "") {
      document.querySelector("body").classList.remove("loading");
      return (remindLightBoxSwitch.value = true);
    }
  }
  document.querySelector("body").classList.remove("loading");
};
</script>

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
        <button class="btn yellow l_size" @click="removeEventAsync()">
          是
        </button>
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
      <div class="btn_box listUse">
        <router-link
          :to="{
            name: 'DealerManagementList',
          }"
          class="btn gray"
        >
          <img src="@/assets/img/icon/turn-back.svg" />
          返回
        </router-link>
        <router-link
          :to="{
            name: 'ContractManagementAdd',
            params: {
              dealerId: parseInt(route?.params?.dealerId),
            },
          }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
      </div>
    </div>

    <div class="table_box">
      <table>
        <thead>
          <tr>
            <th class="sort w_120">
              <span
                >合約起日<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('contractStartDate', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_120">
              <span
                >合約迄日<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('contractEndDate', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="w_175">目標台數</th>
            <th class="w_120">簽約總台數</th>
            <th>合約掃描檔</th>
            <th class="sort w_120">
              <span
                >負責業務<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('employeeName', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="(data, id) in store.resultDealerContractData.infos"
            :key="id"
          >
            <tr>
              <td data-name="合約起日">
                {{
                  data.contractStartDate
                    ? dateFactory.dateFormatWithZero(
                        new Date(data.contractStartDate)
                      )
                    : ""
                }}
              </td>
              <td data-name="合約迄日">
                {{
                  data.contractEndDate
                    ? dateFactory.dateFormatWithZero(
                        new Date(data.contractEndDate)
                      )
                    : ""
                }}
              </td>
              <td data-name="目標台數" class="nowrap">
                <div>
                  <template
                    v-for="(goalsData, goalsId) in data.dealerContractGoals"
                    :key="goalsId"
                  >
                    <div class="menuPermission" v-if="goalsData.isMain">
                      <span class="first">第{{ goalsId + 1 }}年：</span>
                      <span>{{
                        goalsData.goals
                      }}</span>
                    </div>
                  </template>
                </div>
              </td>
              <td data-name="簽約總台數">
                {{
                  data?.dealerContractGoals?.length > 0
                    ? data?.dealerContractGoals?.reduce(
                        (sum, item) => sum + (item.isMain? item.goals:0),
                        0
                      )
                    : null
                }}
              </td>
              <td data-name="合約掃描檔">
                <div>
                  <template
                    v-for="(fileData, fileId) in data?.dealerContractFiles"
                    :key="fileId"
                  >
                    <br v-if="fileId !== 0" />
                    <a
                      :href="fileData.filePath"
                      target="_blank"
                      class="c_main linkuse"
                      >{{ fileData.oriFileName }}</a
                    >
                  </template>
                </div>
              </td>
              <td data-name="負責業務" class="nowrap">
                {{ data.employeeName }}
              </td>
              <td class="from_tools flex_nowrap" :class="`c${amount_list[id]}`">
                <div class="from_tools_box free_amount" ref="free_amount">
                  <router-link
                    :to="{
                      name: 'ContractManagementEdit',
                      params: {
                        dealerId: parseInt(route?.params?.dealerId),
                        dealerContractId: data.dealerContractId,
                      },
                    }"
                    class="td_brown"
                  >
                    <ShowSvg name="edit" />
                    編輯
                  </router-link>
                  <a
                    href="javascript:;"
                    class="td_red"
                    @click="removeEvent(data.dealerContractId)"
                  >
                    <ShowSvg name="delete" />
                    刪除
                  </a>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <div
      v-if="store.resultDealerContractData.infos?.length === 0"
      class="noDataText"
    ></div>

    <Pagination
      v-if="store.resultDealerContractData?.totalCount > 0"
      :currentPage="store.getDealerContractParam.CurrentPage"
      :pageSize="store.getDealerContractParam.PageSize"
      :totalCount="store.resultDealerContractData?.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>
