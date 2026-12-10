<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <LightBox
      :lightBoxSwitch="successLightBoxSwitch"
      :small="true"
      class="clock_jump"
    >
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/check-mark.svg" />
        <p>編輯成功，重新登入後資料即可生效</p>
      </div>
      <div class="btn_box jcc">
        <router-link
          :to="{ name: 'CompanyList' }"
          class="btn deep l_size long_size"
          @click="successLightBoxSwitch = false"
        >
          返回列表
        </router-link>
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
    <Form
      id="companyForm"
      name="companyForm"
      @submit="onSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="content_main">
        <div class="label_form">
          <div
            class="text_box fullup"
            :class="{ type_red: errors.companyName }"
          >
            <label class="text_main">
              <Field
                name="companyName"
                type="text"
                required=""
                v-model="store.getPutCompanyDataBox.companyName"
              />
              <b class="title">*公司名稱</b>
            </label>
            <span v-show="errors.companyName" class="remind_text">
              {{ errors.companyName }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.companyCode }">
            <label class="text_main">
              <Field
                name="companyCode"
                type="text"
                required=""
                v-model="store.getPutCompanyDataBox.companyCode"
              />
              <b class="title">*代碼</b>
            </label>
            <span v-show="errors.companyCode" class="remind_text">
              {{ errors.companyCode }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.guiNumber }">
            <label class="text_main">
              <Field
                name="guiNumber"
                type="text"
                required=""
                v-model="store.getPutCompanyDataBox.guiNumber"
              />
              <b class="title">*統編</b>
            </label>
            <span v-show="errors.guiNumber" class="remind_text">
              {{ errors.guiNumber }}
            </span>
          </div>
          <div class="address_box">
            <div class="select_box sort_show">
              <label class="select_main">
                <select
                  required
                  v-model="store.getResultCompanyDataBox.companyAddressCityId"
                  @change="
                    cityChang(
                      store.getResultCompanyDataBox.companyAddressCityId
                    )
                  "
                >
                  <template
                    v-for="(city, Index) in dropdowns.resultDropdownCity.infos"
                  >
                    <option :value="city.value">{{ city.text }}</option>
                  </template>
                </select>
                <b class="title">*縣市</b>
                <Svg name="arrow_b"></Svg>
              </label>
            </div>
            <div class="select_box sort_show">
              <label class="select_main">
                <select
                  required
                  v-model="store.getResultCompanyDataBox.companyAddressTownId"
                >
                  <template
                    v-for="(town, Index) in townList?.get(
                      store.getResultCompanyDataBox.companyAddressCityId
                    )"
                  >
                    <option :value="town.value">{{ town.text }}</option>
                  </template>
                </select>
                <b class="title">*鄉鎮</b>
                <Svg name="arrow_b"></Svg>
              </label>
            </div>
            <div class="text_box" :class="{ type_red: errors.companyAddress }">
              <label class="text_main">
                <Field
                  name="companyAddress"
                  type="text"
                  required=""
                  v-model="store.getPutCompanyDataBox.companyAddress"
                />
                <b class="title">*地址</b>
              </label>
              <span v-show="errors.companyAddress" class="remind_text">
                {{ errors.companyAddress }}
              </span>
            </div>
          </div>
          <div class="text_box" :class="{ type_red: errors.allowableMeter }">
            <label class="text_main">
              <Field
                name="allowableMeter"
                type="text"
                required=""
                v-model="store.getPutCompanyDataBox.allowableMeter"
              />
              <b class="title">*GPS打卡誤差值(公尺)</b>
            </label>
            <span v-show="errors.allowableMeter" class="remind_text">
              {{ errors.allowableMeter }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.companyPhone }">
            <label class="text_main">
              <Field
                name="companyPhone"
                type="text"
                required=""
                v-model="store.getPutCompanyDataBox.companyPhone"
              />
              <b class="title">*電話</b>
            </label>
            <span v-show="errors.companyPhone" class="remind_text">
              {{ errors.companyPhone }}
            </span>
          </div>
          <div class="text_box">
            <label class="text_main">
              <input
                name="companyFax"
                type="text"
                required=""
                v-model="store.getPutCompanyDataBox.companyFax"
              />
              <b class="title">傳真</b>
            </label>
          </div>
          <div class="text_box" :class="{ type_red: errors.contactPerson }">
            <label class="text_main">
              <Field
                name="contactPerson"
                type="text"
                required=""
                v-model="store.getPutCompanyDataBox.contactPerson"
              />
              <b class="title">*聯絡人</b>
            </label>
            <span v-show="errors.contactPerson" class="remind_text">
              {{ errors.contactPerson }}
            </span>
          </div>
          <div
            class="text_box"
            :class="{ type_red: errors.contactPersonPhone }"
          >
            <label class="text_main">
              <Field
                name="contactPersonPhone"
                type="text"
                required=""
                v-model="store.getPutCompanyDataBox.contactPersonPhone"
              />
              <b class="title">*聯絡人電話</b>
            </label>
            <span v-show="errors.contactPersonPhone" class="remind_text">
              {{ errors.contactPersonPhone }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.companyEmail }">
            <label class="text_main">
              <Field
                name="companyEmail"
                type="email"
                required=""
                v-model="store.getPutCompanyDataBox.companyEmail"
              />
              <b class="title">*電子郵件</b>
            </label>
            <span v-show="errors.companyEmail" class="remind_text">
              {{ errors.companyEmail }}
            </span>
          </div>
          <template
            v-for="(item, index) in store.getPutCompanyDataBox.companyIps"
            :key="index"
          >
            <div class="text_box fullup right_icon">
              <label class="text_main">
                <input
                  type="text"
                  required=""
                  v-model.trim="store.getPutCompanyDataBox.companyIps[index]"
                  @change="companyIpsYup"
                />
                <b class="title">IP{{ index + 1 }} 地址</b>
              </label>
              <span class="remind_text contour">請輸入正確IP地址格式</span>
              <a
                href="javascript:;"
                @click="delIp(index)"
                class="icon"
                v-if="index !== 0"
              >
                <Svg name="remove"></Svg>
              </a>
            </div>
          </template>
          <a href="javascript:;" class="c_main linkuse" @click="addIp"
            >+ 新增IP地址</a
          >
        </div>
      </div>
      <p class="out_title">駐點地址設定</p>
      <div class="content_main">
        <template
          v-for="(data, index) in store.getPutCompanyDataBox.companyAddresses"
        >
          <p class="moses_line" v-if="index !== 0"></p>
          <div class="label_form">
            <div class="address_box fullup">
              <div class="select_box sort_show">
                <label class="select_main">
                  <select
                    v-model="
                      store.getPutCompanyDataBox.companyAddresses[index]
                        .clockCityId
                    "
                    @change="
                      cityChang(
                        store.getPutCompanyDataBox.companyAddresses[index]
                          .clockCityId,
                        index
                      )
                    "
                    required
                  >
                    <template
                      v-for="(city, Index) in dropdowns.resultDropdownCity
                        .infos"
                    >
                      <option :value="city.value">{{ city.text }}</option>
                    </template>
                  </select>
                  <b class="title">*縣市</b>
                  <Svg name="arrow_b"></Svg>
                </label>
              </div>
              <div class="select_box sort_show">
                <label class="select_main">
                  <select
                    v-model="
                      store.getPutCompanyDataBox.companyAddresses[index]
                        .clockTownId
                    "
                    required
                  >
                    <template
                      v-for="(town, Index) in townList?.get(
                        store.getPutCompanyDataBox.companyAddresses[index]
                          .clockCityId
                      )"
                    >
                      <option :value="town.value">{{ town.text }}</option>
                    </template>
                  </select>
                  <b class="title">*鄉鎮</b>
                  <Svg name="arrow_b"></Svg>
                </label>
              </div>
              <div class="text_box">
                <label class="text_main">
                  <input
                    v-model="
                      store.getPutCompanyDataBox.companyAddresses[index]
                        .clockAddress
                    "
                    type="text"
                    required
                  />
                  <b class="title">*地址</b>
                </label>
              </div>
              <div class="text_box right_icon">
                <label class="text_main">
                  <input
                    v-model="
                      store.getPutCompanyDataBox.companyAddresses[index]
                        .allowableMeter
                    "
                    type="text"
                    required
                  />
                  <b class="title">*GPS打卡誤差值(公尺)</b>
                </label>
                <a
                  href="javascript:;"
                  @click="CAData.delCA(index)"
                  class="icon"
                >
                  <Svg name="remove"></Svg>
                </a>
              </div>
            </div>
          </div>
        </template>
        <a
          href="javascript:;"
          class="c_main linkuse d_inline_flex"
          :class="{
            mt_1d5rem: store.getPutCompanyDataBox.companyAddresses.length > 0,
          }"
          @click="CAData.addCA"
          >+ 新增駐點地址</a
        >
      </div>

      <p class="out_title">工時設定</p>
      <div class="content_main">
        <div class="label_form">
          <div class="select_box">
            <label class="select_main">
              <select
                required=""
                v-model="store.getPutCompanyDataBox.clockInstitution"
              >
                <template
                  v-for="item in dropdowns.resultDropdownClockInstitution.infos"
                  :key="item.value"
                >
                  <option :value="item.value">{{ item.text }}</option>
                </template>
              </select>
              <b class="title">*工時制度</b>
              <Svg name="arrow_b"></Svg>
            </label>
          </div>
        </div>
      </div>
      <p class="out_title">例假、休息日設定</p>
      <div class="content_main">
        <div class="label_form">
          <div class="select_box" :class="{ type_red: errors.fixedDayOfWeek }">
            <label class="select_main">
              <Field
                name="fixedDayOfWeek"
                as="select"
                required
                v-model="store.getPutCompanyDataBox.fixedDayOfWeek"
                @change="sameClear('fixedDayOfWeek')"
              >
                <option
                  v-if="store.getPutCompanyDataBox.restDayOfWeek !== '0'"
                  value="0"
                >
                  星期日
                </option>
                <option
                  v-if="store.getPutCompanyDataBox.restDayOfWeek !== '1'"
                  value="1"
                >
                  星期一
                </option>
                <option
                  v-if="store.getPutCompanyDataBox.restDayOfWeek !== '2'"
                  value="2"
                >
                  星期二
                </option>
                <option
                  v-if="store.getPutCompanyDataBox.restDayOfWeek !== '3'"
                  value="3"
                >
                  星期三
                </option>
                <option
                  v-if="store.getPutCompanyDataBox.restDayOfWeek !== '4'"
                  value="4"
                >
                  星期四
                </option>
                <option
                  v-if="store.getPutCompanyDataBox.restDayOfWeek !== '5'"
                  value="5"
                >
                  星期五
                </option>
                <option
                  v-if="store.getPutCompanyDataBox.restDayOfWeek !== '6'"
                  value="6"
                >
                  星期六
                </option>
              </Field>
              <b class="title">*例假日</b>
              <Svg name="arrow_b"></Svg>
            </label>
            <span v-show="errors.fixedDayOfWeek" class="remind_text">
              {{ errors.fixedDayOfWeek }}
            </span>
          </div>
          <div class="select_box" :class="{ type_red: errors.restDayOfWeek }">
            <label class="select_main">
              <Field
                name="restDayOfWeek"
                as="select"
                required
                v-model="store.getPutCompanyDataBox.restDayOfWeek"
                @change="sameClear('restDayOfWeek')"
              >
                <option
                  v-if="store.getPutCompanyDataBox.fixedDayOfWeek !== '0'"
                  value="0"
                >
                  星期日
                </option>
                <option
                  v-if="store.getPutCompanyDataBox.fixedDayOfWeek !== '1'"
                  value="1"
                >
                  星期一
                </option>
                <option
                  v-if="store.getPutCompanyDataBox.fixedDayOfWeek !== '2'"
                  value="2"
                >
                  星期二
                </option>
                <option
                  v-if="store.getPutCompanyDataBox.fixedDayOfWeek !== '3'"
                  value="3"
                >
                  星期三
                </option>
                <option
                  v-if="store.getPutCompanyDataBox.fixedDayOfWeek !== '4'"
                  value="4"
                >
                  星期四
                </option>
                <option
                  v-if="store.getPutCompanyDataBox.fixedDayOfWeek !== '5'"
                  value="5"
                >
                  星期五
                </option>
                <option
                  v-if="store.getPutCompanyDataBox.fixedDayOfWeek !== '6'"
                  value="6"
                >
                  星期六
                </option>
              </Field>
              <b class="title">*休息日</b>
              <Svg name="arrow_b"></Svg>
            </label>
            <span v-show="errors.restDayOfWeek" class="remind_text">
              {{ errors.restDayOfWeek }}
            </span>
          </div>
        </div>
      </div>
    </Form>
    <div class="btn_box jcc three" v-if="!viewPage">
      <button
        type="submit"
        class="btn yellow img_w16 l_size"
        form="companyForm"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <button class="btn gray l_size" @click="reset">
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </button>
      <router-link to="/CompanyList" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<script>
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import { useStoreCompany } from "@/store/company";
import { useStoreDropdowns } from "@/store/dropdowns";

import { ref, onMounted, onUnmounted } from "vue";
import { computed } from "@vue/reactivity";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import LightBox from "@/components/LightBox.vue";
import { resetEvent } from "@/assets/js/common";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
    Form,
    Field,
    LightBox,
  },
  setup(props) {
    const route = useRoute();
    const router = useRouter();
    const store = useStoreCompany();
    const dropdowns = useStoreDropdowns();
    const remindLightBoxSwitch = ref(false);
    const successLightBoxSwitch = ref(false);
    const townList = ref(new Map());
    let viewPage = ref(false);

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = [
        "CompanyList",
        "CompanyAdd",
        "CompanyView",
        "CompanyEdit",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("company");
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.companyParam.companyId = route.params.companyCode;
      await store.actionEditInitAsync();
      store.getPutCompanyDataBox.companyId = route.params.companyCode;

      await Promise.all([
        dropdowns.actionGetDropdownClockInstitutionAsync(),
        dropdowns.actionGetDropdownCityAsync(),
        dropdowns.actionGetDropdownTownCityAsync(
          store.getResultCompanyDataBox.companyAddressCityId
        ),
      ]);

      townList.value.set(
        store.getResultCompanyDataBox.companyAddressCityId,
        dropdowns.resultDropdownTown.infos
      );
      if (!townList.value.has(1)) {
        await dropdowns.actionGetDropdownTownCityAsync(1);
        townList.value.set(1, dropdowns.resultDropdownTown.infos);
      }
      for (let i in store.getResultCompanyDataBox.companyAddresses) {
        if (
          !townList.value.has(
            store.getResultCompanyDataBox.companyAddresses[i].clockCityId
          )
        ) {
          await dropdowns.actionGetDropdownTownCityAsync(
            store.getResultCompanyDataBox.companyAddresses[i].clockCityId
          );
          townList.value.set(
            store.getResultCompanyDataBox.companyAddresses[i].clockCityId,
            dropdowns.resultDropdownTown.infos
          );
        }
      }
      document.querySelector("body").classList.remove("loading");
    });

    const cityChang = async (cityId, index) => {
      document.querySelector("body").classList.add("loading");
      if (!townList.value.has(cityId)) {
        await dropdowns.actionGetDropdownTownCityAsync(cityId);
        townList.value.set(cityId, dropdowns.resultDropdownTown.infos);
      } else {
        dropdowns.resultDropdownTown.infos = townList.value.get(cityId);
      }
      if (index !== undefined) {
        store.getPutCompanyDataBox.companyAddresses[index].clockTownId = "";
      } else {
        store.getResultCompanyDataBox.companyAddressTownId = "";
      }
      document.querySelector("body").classList.remove("loading");
    };

    const addIp = () => {
      store.getPutCompanyDataBox.companyIps.push("");
    };

    const delIp = (index) => {
      store.getPutCompanyDataBox.companyIps.splice(index, 1);
    };

    // 送資料
    const sendApi = async () => {
      document.querySelector("body").classList.add("loading");
      store.getPutCompanyDataBox.companyAddresses =
        store.getResultCompanyDataBox.companyAddresses.filter(
          (item) => item.clockAddress && item.clockCityId && item.clockTownId
        );

      store.getPutCompanyDataBox.companyAddressCityId =
        store.getResultCompanyDataBox.companyAddressCityId;
      store.getPutCompanyDataBox.companyAddressTownId =
        store.getResultCompanyDataBox.companyAddressTownId;

      await store.actionPutCompanyAsync();
      if (store.resultErrorMessage) remindLightBoxSwitch.value = true;
      else successLightBoxSwitch.value = true;
      document.querySelector("body").classList.remove("loading");
    };

    const reset = async () => {
      document.querySelector("body").classList.add("loading");
      await store.actionEditInitAsync();
      document.querySelector("body").classList.remove("loading");
    };

    const onSubmit = (values) => {
      const target = document.querySelector(".type_red");
      if (target) {
        const ww = window.innerWidth;
        let height;
        if (ww < 1024) {
          height = target.offsetTop - 88;
        } else {
          height = target.offsetTop - 16;
        }
        window.scroll({
          top: height,
          behavior: "smooth",
        });
      } else {
        sendApi();
      }
    };

    const schema = computed(() => {
      return Yup.object().shape({
        companyName: Yup.string().required("此為必填欄位"),
        companyCode: Yup.string().required("此為必填欄位"),
        guiNumber: Yup.mixed().test("", "請輸入有效統一編號碼", (value) => {
          if (!value.match(/^\d{8}$/)) return false;
          // ↑ 檢測是否為8位的數字
          const rule = [1, 2, 1, 2, 1, 2, 4, 1];
          // ↑ 驗證規則需要的乘數
          let result = 0;
          rule.forEach((item, index) => {
            let count = parseInt(value[index]) * item;
            // ↑ 第n個數字乘上rule[n]
            if (count >= 10) count = ((count / 10) | 0) + (count % 10);
            // ↑ 如果乘起來 >= 10的話 就兩數相加
            result = result + count;
            // ↑ 把計算好的數字總和
          });
          if (result % 5 === 0) return true;
          // ↑ 2023/04 開始會有新規則的統編 只要總和可以被5整除就是合法的 (舊制是可以被10整除)
          else {
            if (parseInt(value[6]) !== 7) return false;
            else {
              result--;
              return result % 5 === 0 ? true : false;
              // ↑ 特殊規則 如果第7個數字是7的話 他的乘積(7 * 4 = 28) => (2 + 8 = 10) 可以當1或是當0使用
              // 上面寫好的算式是預設當1來使用 所以如果沒過的話可以再減1判斷一次
            }
          }
        }),
        companyAddress: Yup.string().required("此為必填欄位"),
        companyPhone: Yup.string().required("此為必填欄位"),
        contactPerson: Yup.string().required("此為必填欄位"),
        contactPersonPhone: Yup.string().required("此為必填欄位"),
        companyEmail: Yup.string()
          .required("此為必填欄位")
          .email("電子信箱需要符合格式"),
        fixedDayOfWeek: Yup.mixed().required("此為必填欄位"),
        restDayOfWeek: Yup.mixed().required("此為必填欄位"),
        allowableMeter: Yup.number().nullable().required("此為必填欄位"),
      });
    });

    const onInvalidSubmit = ({ values, errors, results }) => {
      const target = document.querySelector(".type_red");
      if (target) {
        const ww = window.innerWidth;
        let height;
        if (ww < 1024) {
          height = target.offsetTop - 88;
        } else {
          height = target.offsetTop - 16;
        }
        window.scroll({
          top: height,
          behavior: "smooth",
        });
      }
    };

    const companyIpsYup = (event) => {
      if (
        event.target.value.match(
          /^((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3}$/
        )
      ) {
        event.target.parentElement.parentElement.classList.remove("type_red");
      } else {
        event.target.parentElement.parentElement.classList.add("type_red");
      }
    };

    const sameClear = (target) => {
      if (
        parseInt(store.getPutCompanyDataBox.restDayOfWeek) ===
        parseInt(store.getPutCompanyDataBox.fixedDayOfWeek)
      ) {
        target === "fixedDayOfWeek"
          ? (store.getPutCompanyDataBox.restDayOfWeek = null)
          : (store.getPutCompanyDataBox.fixedDayOfWeek = null);
      }
    };

    const CAData = ref({
      addCA: () => {
        store.getPutCompanyDataBox.companyAddresses.push({
          clockCityId: 1,
          clockTownId: 1,
          clockAddress: "",
        });
      },
      delCA: (index) => {
        store.getPutCompanyDataBox.companyAddresses.splice(index, 1);
      },
    });

    return {
      store,
      dropdowns,
      viewPage,
      addIp,
      delIp,
      sendApi,
      reset,
      schema,
      onSubmit,
      onInvalidSubmit,
      remindLightBoxSwitch,
      companyIpsYup,
      sameClear,
      successLightBoxSwitch,
      CAData,
      townList,
      cityChang,
    };
  },
};
</script>
