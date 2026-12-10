<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true" class="clock_jump">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>請確認資料是否完整</p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="lightBoxSwitch = false"
        >
          關閉
        </a>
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
          @click="closeRemindEvent"
        >
          關閉
        </a>
      </div>
    </LightBox>

    <div class="tool_box">
      <div class="search_box">
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              v-model="store.putCompanyOptionDataBox.companyId"
              disabled
            >
              <template
                v-for="(data, id) in storeDropdowns.resultDropdownCompany.infos"
                :key="id"
              >
                <option :value="data.value">{{ data.text }}</option>
              </template>
            </select>
            <b class="title">*公司名稱</b>
            <UseSvg name="arrow_b"></UseSvg>
          </label>
        </div>
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              v-model="store.putCompanyOptionDataBox.systemOptionId"
              @change="dataEvents.clearOptionValue"
              disabled
            >
              <template
                v-for="(data, id) in storeDropdowns.resultDropdownSystemOption"
                :key="id"
              >
                <option :value="data.value">{{ data.text }}</option>
              </template>
            </select>
            <b class="title">*選項類別</b>
            <UseSvg name="arrow_b"></UseSvg>
          </label>
        </div>
      </div>
    </div>

    <div class="data_list_box">
      <FlyBox
        :flyIng="flyBoxSwitch"
        v-if="store.postCompanyOptionDataBox.companyOptionDetails.length > 0"
      >
        <a
          href="javascript:;"
          class="close sort_show"
          @click="flyBoxSwitch = false"
        >
          <UseSvg name="close"></UseSvg>
        </a>
        <Draggable
          v-model="store.postCompanyOptionDataBox.companyOptionDetails"
          :maxLevel="1"
          :watermark="false"
          :key="enforceRender"
          @leave="enforceRender += 1"
          @change="dataEvents.sort"
        >
          <template #default="{ node }">
            <div class="data_list">
              <div class="full_flex">
                <div class="sort_show drag_btn">
                  <UseSvg name="hamburger"></UseSvg>
                </div>
                <div class="text_box sort_show">
                  <label class="text_main">
                    <input
                      type="text"
                      required
                      v-model.trim="node.optionText"
                    />
                    <b class="title">選項名稱</b>
                  </label>
                </div>
                <div
                  class="text_box"
                  v-if="
                    store.putCompanyOptionDataBox.systemOptionId === 2 ||
                    store.putCompanyOptionDataBox.systemOptionId === 4
                  "
                >
                  <label class="text_main">
                    <input
                      type="text"
                      required
                      v-model.trim="node.optionValue"
                      @change="
                        node.optionValue = toFixedInput(node.optionValue)
                      "
                    />
                    <b class="title">選項值</b>
                  </label>
                </div>
              </div>
            </div>
          </template>
        </Draggable>
      </FlyBox>
      <a href="javascript:;" class="fly_sort" @click="flyBoxSwitch = true">
        <UseSvg name="sort"></UseSvg>
      </a>
    </div>
    <div class="btn_box three jcc">
      <a href="javascript:;" class="btn yellow img_w16 l_size" @click="sendApi">
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </a>
      <a
        href="javascript:;"
        class="btn gray img_w16 l_size"
        @click="dataEvents.reset"
      >
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </a>
      <router-link to="/OptionList" class="btn gray img_w16 l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import UseSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreCompanyOption } from "@/store/companyOptionDetail";
import { Draggable } from "@he-tree/vue";
import "@he-tree/vue/style/default.css";
import FlyBox from "@/components/FlyBox.vue";
import LightBox from "@/components/LightBox.vue";
import { resetEvent } from "@/assets/js/common.js";

export default {
  props: {
    title: String,
  },
  components: {
    UseSvg,
    UserInformation,
    Draggable,
    FlyBox,
    LightBox,
  },
  setup() {
    const store = useStoreCompanyOption();
    const storeDropdowns = useStoreDropdowns();
    const enforceRender = ref(0);
    const flyBoxSwitch = ref(false);
    const lightBoxSwitch = ref(false);
    const route = useRoute();
    const router = useRouter();
    const remindLightBoxSwitch = ref(false);
    const errorMessage = ref("");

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
      } else {
        store.postCompanyOptionDataBox = {
          companyOptionDetails: [
            {
              optionText: "",
              sort: 1,
              optionValue: null,
            },
          ],
          companyId: "",
          systemOptionId: null,
        };
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");

      await Promise.all([
        storeDropdowns.actionGetDropdownCompanyAsync(),
        storeDropdowns.actionGetDropdownSystemOptionAsync(),
      ]);

      await dataEvents.reset();
      document.querySelector("body").classList.remove("loading");
    });

    const dataEvents = {
      sort: () =>
        store.postCompanyOptionDataBox.companyOptionDetails.forEach(
          (item, index, array) => (array[index].sort = index)
        ),
      clearOptionValue: () => {
        if (store.postCompanyOptionDataBox.systemOptionId !== 2) {
          store.postCompanyOptionDataBox.companyOptionDetails.forEach(
            (item, index, array) => (array[index].optionValue = null)
          );
        }
      },
      reset: async () => {
        document.querySelector("body").classList.add("loading");
        store.getCompanyOptionParam.companyId = parseInt(
          route.params.companyId
        );
        store.putCompanyOptionDataBox.companyId = parseInt(
          route.params.companyId
        );
        store.getCompanyOptionParam.systemOptionId = parseInt(
          route.params.systemOptionId
        );
        store.putCompanyOptionDataBox.systemOptionId = parseInt(
          route.params.systemOptionId
        );
        await store.actionGetCompanyOptionAsync();
        store.postCompanyOptionDataBox.companyOptionDetails = [];
        store.resultDataBox.infos.forEach((item) => {
          store.postCompanyOptionDataBox.companyOptionDetails.push({
            optionText: item.optionText,
            sort: item.sort,
            optionValue: item.optionValue,
            companyOptionDetailId: item.companyOptionDetailId,
          });
        });
        dataEvents.sort();
        enforceRender.value++;
        document.querySelector("body").classList.remove("loading");
      },
    };

    const sendApi = async () => {
      document.querySelector("body").classList.add("loading");
      if (
        !store.putCompanyOptionDataBox.companyId ||
        store.putCompanyOptionDataBox.systemOptionId === ""
      ) {
        lightBoxSwitch.value = true;
        return;
      }

      const result =
        store.putCompanyOptionDataBox.systemOptionId === 2
          ? store.postCompanyOptionDataBox.companyOptionDetails.find(
              (item) => !item.optionText || item.optionValue === null
            )
          : store.postCompanyOptionDataBox.companyOptionDetails.find(
              (item) => !item.optionText
            );

      if (result) {
        lightBoxSwitch.value = true;
        return;
      }

      for (let i in store.postCompanyOptionDataBox.companyOptionDetails) {
        store.putCompanyOptionDataBox.optionText =
          store.postCompanyOptionDataBox.companyOptionDetails[i].optionText;
        store.putCompanyOptionDataBox.optionValue =
          store.postCompanyOptionDataBox.companyOptionDetails[i].optionValue;
        store.putCompanyOptionDataBox.sort =
          store.postCompanyOptionDataBox.companyOptionDetails[i].sort;
        store.putCompanyOptionDataBox.companyOptionDetailId =
          store.postCompanyOptionDataBox.companyOptionDetails[
            i
          ].companyOptionDetailId;
        await store.actionPutCompanyOptionAsync();
        document.querySelector("body").classList.remove("loading");
        if (store.resultErrorMessage !== "")
          errorMessage.value = store.resultErrorMessage;
      }
      if (errorMessage.value) {
        remindLightBoxSwitch.value = true;
      } else {
        router.push("/OptionList");
      }
    };

    const toFixedInput = (target) => {
      target = parseInt(target) || 0;
      if (isNaN(target) || target < 0) target = 0;
      return target;
    };

    const closeRemindEvent = () => {
      remindLightBoxSwitch.value = false;
      errorMessage.value = "";
    };

    return {
      store,
      storeDropdowns,
      enforceRender,
      flyBoxSwitch,
      lightBoxSwitch,
      dataEvents,
      remindLightBoxSwitch,
      errorMessage,
      sendApi,
      toFixedInput,
      closeRemindEvent,
    };
  },
};
</script>
