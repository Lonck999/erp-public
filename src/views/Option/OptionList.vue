<template>
  <div class="content_box">
    <UserInformation />
    <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true">
      <div class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要刪除資料?
      </div>
      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="closeLightBox()">是</button>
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
        <router-link
          v-if="routerLink.switch"
          :to="{ name: routerLink.permission ? 'CompanyList' : 'Index' }"
          class="btn deep l_size long_size"
        >
          {{ routerLink.permission ? "前往公司資訊管理" : "返回首頁" }}
        </router-link>
        <a
          v-else
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="remindLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>
    <p class="out_title">{{ title }}</p>
    <div class="tool_box">
      <div class="search_box">
        <div class="select_box l_size mobile_50">
          <label class="select_main">
            <select
              required
              v-model="store.getCompanyOptionParam.companyId"
              @change="submitEvent"
            >
              <template
                v-for="(data, id) in storeDropdowns.resultDropdownCompany.infos"
                :key="id"
              >
                <option :value="data.value">{{ data.text }}</option>
              </template>
            </select>
            <b class="title">公司名稱</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <div class="select_box l_size mobile_50">
          <label class="select_main">
            <select
              required
              v-model="store.getCompanyOptionParam.systemOptionId"
              @change="submitEvent"
            >
              <template
                v-for="(data, id) in storeDropdowns.resultDropdownSystemOption"
                :key="id"
              >
                <option :value="data.value">{{ data.text }}</option>
              </template>
            </select>
            <b class="title">選項類別</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
      </div>
      <div v-if="routeLimit.isCreate" class="btn_box listUse">
        <a
          href="javascript:;"
          @click="getParams('OptionAdd')"
          class="btn yellow"
        >
          <Svg name="plus"></Svg>
          新增
        </a>
        <a
          v-if="canEdit"
          href="javascript:;"
          @click="getParams('OptionEdit')"
          class="btn yellow"
        >
          <Svg name="edit"></Svg>
          編輯
        </a>
      </div>
    </div>

    <div
      class="table_box"
      :class="{ noDataTable: store.resultDataBox?.infos == 0 }"
    >
      <table>
        <thead>
          <tr>
            <th class="w_250">
              <span> 選項類別 </span>
            </th>
            <th class="sort">
              <span>
                選項名稱
                <SortBtn
                  :situation="
                    store.getCompanyOptionParam.isDesc === false
                      ? '02'
                      : store.getCompanyOptionParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'optionText'"
                  :apiSortName="store.getCompanyOptionParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th
              v-if="
                store.getCompanyOptionParam?.systemOptionId === 2 ||
                store.getCompanyOptionParam?.systemOptionId === 4
              "
              class="w_100"
            >
              <span>
                選項值
                <SortBtn
                  :situation="
                    store.getCompanyOptionParam.isDesc === false
                      ? '02'
                      : store.getCompanyOptionParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'optionValue'"
                  :apiSortName="store.getCompanyOptionParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, id) in store.resultDataBox.infos" :key="id">
            <td data-name="選項類別">
              {{
                storeDropdowns?.resultDropdownSystemOption?.find(
                  (e) => e.value === item.systemOptionId
                ).text
              }}
            </td>
            <td data-name="選項名稱">
              {{ item.optionText }}
            </td>
            <td
              data-name="選項值"
              v-if="
                store.getCompanyOptionParam?.systemOptionId === 2 ||
                store.getCompanyOptionParam?.systemOptionId === 4
              "
            >
              {{ item.optionValue }}
            </td>
            <td class="from_tools" :class="`c${amount_list[id]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <a
                  href="javascript:;"
                  class="td_red"
                  @click="delLightBox(item.companyOptionDetailId)"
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
    <div v-if="store.resultDataBox?.infos == 0" class="noDataText"></div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreCompanyOption } from "@/store/companyOptionDetail";
import { routeInfo, resetEvent } from "@/assets/js/common";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import SortBtn from "@/components/SortBtn.vue";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, Svg, LightBox, SortBtn },
  setup() {
    const router = useRouter();
    const store = useStoreCompanyOption();
    const storeDropdowns = useStoreDropdowns();
    const remindLightBoxSwitch = ref(false);
    const routerLink = ref({ switch: false, permission: false });
    let lightBoxSwitch = ref(false);
    let erpUserInfo = null;

    const canEdit = computed(() => store.resultDataBox.infos?.length > 0);

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = ["OptionList", "OptionEdit", "OptionAdd"];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("option");
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));

      await storeDropdowns.actionGetDropdownCompanyAsync();
      if (storeDropdowns.resultDropdownCompany?.infos?.length === 0) {
        routerLink.value.switch = true;
        routerLink.value.permission = routeInfo.value.find(
          (item) => item.menuName === "CompanyList"
        )?.isCreate;
        remindLightBoxSwitch.value = true;
        store.resultErrorMessage = "查無公司資料，請先新增";
        document.querySelector("body").classList.remove("loading");
        return;
      }
      await storeDropdowns.actionGetDropdownSystemOptionAsync();

      if (store.getCompanyOptionParam.companyId === null) {
        store.getCompanyOptionParam.companyId = erpUserInfo.companyId;
      }

      if (store.getCompanyOptionParam.systemOptionId === null) {
        store.getCompanyOptionParam.systemOptionId =
          storeDropdowns.resultDropdownSystemOption[0].value;
      }

      await store.actionGetCompanyOptionAsync();
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    });

    //刪除彈窗
    const delLightBox = (e) => {
      lightBoxSwitch.value = true;
      store.delCompanyOptionDataBox.companyOptionDetailId = e;
    };

    const closeLightBox = async (e) => {
      document.querySelector("body").classList.add("loading");
      await store.actionDelCompanyOptionAsync();
      lightBoxSwitch.value = false;
      if (store.resultErrorMessage !== "") {
        remindLightBoxSwitch.value = true;
      } else {
        await store.actionGetCompanyOptionAsync();
        amount_list.value = [];
        countFreeAmount(free_amount.value, amount_list.value);
      }
      document.querySelector("body").classList.remove("loading");
    };

    // route limit
    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "OptionList")
    );

    // 動態 c${ 1 ~ 4 } class 加入
    const free_amount = ref();
    const amount_list = ref([]);
    function countFreeAmount(refBind, list) {
      refBind?.map((item) => list.push(item.children.length));
    }

    const submitEvent = async () => {
      document.querySelector("body").classList.add("loading");
      await store.actionGetCompanyOptionAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    const getParams = (situation) => {
      router.push({
        name: situation,
        params: {
          companyId: store.getCompanyOptionParam.companyId,
          systemOptionId: store.getCompanyOptionParam.systemOptionId,
        },
      });
    };

    // sort -------
    const sortEvent = async (sortName) => {
      document.querySelector("body").classList.add("loading");
      if (store.getCompanyOptionParam.orderBy === sortName) {
        if (store.getCompanyOptionParam.isDesc) {
          store.getCompanyOptionParam.isDesc = false;
          store.getCompanyOptionParam.orderBy = "";
        } else {
          store.getCompanyOptionParam.isDesc = true;
        }
      } else {
        store.getCompanyOptionParam.orderBy = sortName;
        store.getCompanyOptionParam.isDesc = false;
      }
      await store.actionGetCompanyOptionAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    return {
      store,
      storeDropdowns,
      lightBoxSwitch,
      routeLimit,
      free_amount,
      amount_list,
      canEdit,
      remindLightBoxSwitch,
      routerLink,
      delLightBox,
      closeLightBox,
      submitEvent,
      getParams,
      sortEvent,
      SortBtn,
    };
  },
};
</script>
