<template>
  <div class="content_box">
    <UserInformation />
    <LightBox
      :lightBoxSwitch="successLightBoxSwitch"
      :small="true"
      class="clock_jump"
    >
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/check-mark.svg" />
        <p>修改成功，重新登入後資料即可生效</p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="successLightBoxSwitch = false; storeDepartment.successMessage = ''"
        >
          關閉
        </a>
      </div>
    </LightBox>
    <p class="out_title">{{ title }}</p>

    <div class="table_box">
      <table>
        <thead>
          <tr>
            <th class="sort">
              <span>
                公司名稱
                <SortBtn
                  :situation="
                    store.companyParam.isDesc === false
                      ? '02'
                      : store.companyParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'companyName'"
                  :apiSortName="store.companyParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="from_tools">
              <span> 操作 </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(data, id) in store.getResultCompanyBox.infos" :key="id">
            <td data-name="公司名稱" class="keep">{{ data.companyName }}</td>
            <td class="from_tools" :class="`c${amount_list[id]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <router-link
                  v-if="routeLimit.isUpdate"
                  :to="{
                    name: 'DepartmentEdit',
                    params: { companyId: data.companyId },
                  }"
                  class="td_brown"
                >
                  <Svg name="edit"></Svg>
                  編輯
                </router-link>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import { useStoreCompany } from "@/store/company";
import { useStoreDepartment } from "@/store/department";
import { routeInfo, resetEvent } from "@/assets/js/common";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import LightBox from "@/components/LightBox.vue";
import SortBtn from "@/components/SortBtn.vue";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, Svg, LightBox, SortBtn },
  setup() {
    // route limit
    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "DepartmentList")
    );

    const store = useStoreCompany();
    const storeDepartment = useStoreDepartment();
    const router = useRouter();
    const successLightBoxSwitch = ref(false);

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.companyParam.isPage = false;
      await store.actionGetCompanyAsync();
      document.querySelector("body").classList.remove("loading");

      const successMessage = storeDepartment.successMessage;

      if (successMessage) {
        successLightBoxSwitch.value = true;
      }
      countFreeAmount(free_amount.value, amount_list.value);
    });

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = ["DepartmentList", "DepartmentEdit"];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("department");
      }
    });

    // 動態 c${ 1 ~ 4 } class 加入
    const free_amount = ref();
    const amount_list = ref([]);
    function countFreeAmount(refBind, list) {
      refBind?.map((item) => list.push(item.children.length));
    }

    const sortEvent = async (sortName) => {
      document.querySelector("body").classList.add("loading");
      if (store.companyParam.orderBy === sortName) {
        if (store.companyParam.isDesc) {
          store.companyParam.isDesc = false;
          store.companyParam.orderBy = "";
        } else {
          store.companyParam.isDesc = true;
        }
      } else {
        store.companyParam.orderBy = sortName;
        store.companyParam.isDesc = false;
      }
      await store.actionGetCompanyAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    return {
      store,
      storeDepartment,
      routeLimit,
      successLightBoxSwitch,
      free_amount,
      amount_list,
      sortEvent,
      countFreeAmount,
    };
  },
};
</script>
