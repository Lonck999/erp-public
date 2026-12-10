<template>
  <div class="content_box" :class="{ stop_eventForm: viewPage }">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <div class="content_main mt_0">
      <div class="label_form">
        <div class="text_box fullup">
          <label class="text_main">
            <input
              name="companyName"
              type="text"
              required=""
              v-model="store.getResultCompanyDataBox.companyName"
            />
            <b class="title">*公司名稱</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              name="companyCode"
              type="text"
              required=""
              v-model="store.getResultCompanyDataBox.companyCode"
            />
            <b class="title">*代碼</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              name="guiNumber"
              type="text"
              required=""
              v-model="store.getResultCompanyDataBox.guiNumber"
            />
            <b class="title">*統編</b>
          </label>
        </div>
        <div class="address_box">
          <div class="select_box sort_show">
            <label class="select_main">
              <select
                required
                v-model="store.getResultCompanyDataBox.companyAddressCityId"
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
          <div class="text_box">
            <label class="text_main">
              <input
                name="companyAddress"
                type="text"
                required=""
                v-model="store.getResultCompanyDataBox.companyAddress"
              />
              <b class="title">*地址</b>
            </label>
          </div>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              name="companyPhone"
              type="text"
              required=""
              v-model="store.getResultCompanyDataBox.allowableMeter"
            />
            <b class="title">*GPS打卡誤差值(公尺)</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              name="companyPhone"
              type="text"
              required=""
              v-model="store.getResultCompanyDataBox.companyPhone"
            />
            <b class="title">*電話</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              name="companyFax"
              type="text"
              required=""
              v-model="store.getResultCompanyDataBox.companyFax"
            />
            <b class="title">傳真</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              name="contactPerson"
              type="text"
              required=""
              v-model="store.getResultCompanyDataBox.contactPerson"
            />
            <b class="title">*聯絡人</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              name="contactPersonPhone"
              type="text"
              required=""
              v-model="store.getResultCompanyDataBox.contactPersonPhone"
            />
            <b class="title">*聯絡人電話</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              name="companyEmail"
              type="email"
              required=""
              v-model="store.getResultCompanyDataBox.companyEmail"
            />
            <b class="title">*電子郵件</b>
          </label>
        </div>
        <template
          v-for="(ipList, index) in store.getResultCompanyDataBox.companyIps"
          key="index"
        >
          <div class="text_box fullup right_icon">
            <label class="text_main">
              <input
                type="text"
                required=""
                name=""
                v-model="ipList.ipAddress"
              />
              <b class="title">IP{{ index + 1 }} 地址</b>
            </label>
            <span class="remind_text"></span>
            <a
              href="javascript:;"
              @click="delIp(index)"
              class="icon"
              v-if="index !== 0 && !viewPage"
            >
              <Svg name="remove"></Svg>
            </a>
          </div>
        </template>
      </div>
    </div>
    <p
      class="out_title"
      v-if="store.getResultCompanyDataBox.companyAddresses?.length > 0"
    >
      駐點地址設定
    </p>
    <div
      class="content_main"
      v-if="store.getResultCompanyDataBox.companyAddresses?.length > 0"
    >
      <template
        v-for="(data, index) in store.getResultCompanyDataBox.companyAddresses"
      >
        <p class="moses_line" v-if="index !== 0"></p>
        <div class="label_form">
          <div class="address_box fullup">
            <div class="select_box sort_show">
              <label class="select_main">
                <select
                  v-model="
                    store.getResultCompanyDataBox.companyAddresses[index]
                      .clockCityId
                  "
                  required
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
                  v-model="
                    store.getResultCompanyDataBox.companyAddresses[index]
                      .clockTownId
                  "
                  required
                >
                  <template
                    v-for="(town, Index) in townList?.get(
                      store.getResultCompanyDataBox.companyAddresses[index]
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
                    store.getResultCompanyDataBox.companyAddresses[index]
                      .clockAddress
                  "
                  type="text"
                  required
                />
                <b class="title">*地址</b>
              </label>
            </div>
            <div class="text_box">
              <label class="text_main">
                <input
                  type="text"
                  required=""
                  v-model="store.getResultCompanyDataBox.allowableMeter"
                />
                <b class="title">*GPS打卡誤差值(公尺)</b>
              </label>
            </div>
          </div>
        </div>
      </template>
    </div>
    <p class="out_title">工時設定</p>
    <div class="content_main">
      <div class="label_form">
        <div class="select_box">
          <label class="select_main">
            <select required="">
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
        <div class="select_box">
          <label class="select_main">
            <select
              required=""
              v-model="store.getResultCompanyDataBox.fixedDayOfWeek"
            >
              <option value="0">星期日</option>
              <option value="1">星期一</option>
              <option value="2">星期二</option>
              <option value="3">星期三</option>
              <option value="4">星期四</option>
              <option value="5">星期五</option>
              <option value="6">星期六</option>
            </select>
            <b class="title">*例假日</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <div class="select_box">
          <label class="select_main">
            <select
              required=""
              v-model="store.getResultCompanyDataBox.restDayOfWeek"
            >
              <option value="0">星期日</option>
              <option value="1">星期一</option>
              <option value="2">星期二</option>
              <option value="3">星期三</option>
              <option value="4">星期四</option>
              <option value="5">星期五</option>
              <option value="6">星期六</option>
            </select>
            <b class="title">*休息日</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
      </div>
    </div>
    <div class="btn_box jcc" v-if="!viewPage">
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
    </div>
    <div class="btn_box jcc" v-else>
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
import { resetEvent } from "@/assets/js/common";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
  },
  setup(props) {
    const route = useRoute();
    const router = useRouter();
    const store = useStoreCompany();
    const dropdowns = useStoreDropdowns();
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
      store.$reset();
      dropdowns.$reset();
      store.companyParam.companyId = route.params.companyCode;
      viewPage.value = true;

      await Promise.all([
        dropdowns.actionGetDropdownCityAsync(),
        dropdowns.actionGetDropdownClockInstitutionAsync(),
        store.actionGetCompanyAsync(),
      ]);
      await Promise.all([
        dropdowns.actionGetDropdownTownCityAsync(
          store.getResultCompanyDataBox.companyAddressCityId
        ),
      ]);

      townList.value.set(
        store.getResultCompanyDataBox.companyAddressCityId,
        dropdowns.resultDropdownTown.infos
      );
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

    return {
      store,
      dropdowns,
      viewPage,
      townList,
    };
  },
};
</script>
