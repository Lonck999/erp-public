<template>
  <div class="content_box">
    <UserInformation />
    <!-- <p class="out_title">{{ title }}</p> -->
    <!-- {{ routeInfo }} -->
    <LightBox @closeLightBox="closeLightBox" :lightBoxSwitch="lightBoxSwitch" :small="true" :showCloseBtn="false"
      class="clock_jump" :class="{ abnormal: !abnormal }">
      <div class="clock_main" v-if="abnormal">
        <div class="clock_big">
          <img src="@/assets/img/clock/checkIn.svg" />
          <p>{{ clockType ? "上班" : "下班" }}打卡成功</p>
        </div>
        <div class="info">
          <p class="text" v-if="ipAddress">
            {{ ipAddress }}
          </p>
          <p class="data">
            {{ clockTime.year }}/{{ clockTime.month }}/{{ clockTime.date }}
            {{ clockTime.cnDate }}
          </p>
          <p class="time">{{ clockTime.hour }}:{{ clockTime.min }}</p>
        </div>
        <div class="btn_box jcc">
          <button class="btn gray l_size long_size" @click="closeLightBox">
            關閉
          </button>
        </div>
      </div>
      <div class="clock_main" v-else>
        <div class="clock_big">
          <template v-if="reason.showBtn">
            <div class="img">
              <img src="@/assets/img/clock/error.svg" class="bg" />
              <img src="@/assets/img/clock/error_in.svg" class="mark" />
            </div>
            <p>打卡過早/過晚</p>
          </template>
          <template v-else>
            <div class="img">
              <img src="@/assets/img/clock/error.svg" class="bg" />
              <img src="@/assets/img/clock/error_in.svg" class="mark" />
            </div>
            <p>{{ clockType ? "上班" : "下班" }}打卡異常</p>
          </template>
        </div>
        <div class="info">
          <p class="text">
            {{
              clockType
                ? storeClock.clockInfo.clockInErrorMessage
                : storeClock.clockInfo.clockOutErrorMessage
            }}
            <!-- 現在非公司正常營業時間，系統考勤打卡服務關閉中！<br />是否前往補卡作業? -->
          </p>
        </div>
        <template v-if="reason.showBtn">
          <div class="select_box">
            <label class="select_main m_size">
              <select required v-model="abnormalData.abnormalValue" @change="abnormalData.abnormalSelectEvent">
                <option value="another">自行填寫</option>
                <template v-if="abnormalData.isFormatEarlyLateAlert">
                  <template v-for="(item, id) in abnormalData.abnormalSelect" :key="id">
                    <option :value="item.optionText">
                      {{ item.optionText }}
                    </option>
                  </template>
                </template>
              </select>
              <b class="title">填寫原因</b>
              <ShowSvg name="arrow_b"></ShowSvg>
            </label>
          </div>
          <div class="textarea_box full" v-if="abnormalData.abnormalValue === 'another'">
            <label>
              <textarea name="overtimeRemark" cols="30" rows="10" v-model="storeClock.putClockRemarkParam.remark"
                maxlength="10" />

              <b class="title">填寫異常原因</b>
              <span class="textCount">
                {{ storeClock.putClockRemarkParam.remark.length ?? 0 }} /
                10</span>
            </label>
          </div>
          <div class="btn_box jcc">
            <button class="btn gray l_size" :class="{
              disabled: storeClock.putClockRemarkParam.remark.length <= 0,
            }" @click="sendReason">
              送出
            </button>
          </div>
          <p class="or" v-if="OvertimePermission"></p>
        </template>
        <div class="btn_box ffc aic">
          <template v-if="isLatePenalty"></template>
          <template v-if="reason.showBtn">
            <router-link v-if="OvertimePermission" :to="{
              name: 'OvertimeAdd',
            }" class="btn yellow l_size long_size">
              <img src="@/assets/img/icon/add.svg" />申請加班
            </router-link>
          </template>
          <template v-else-if="!isLatePenalty && !reason.showBtn">
            <router-link v-if="compensatePermission" :to="{
              name: 'Compensate',
              params: { type: `${clockType ? 'IN' : 'OUT'}` },
            }" class="btn yellow l_size long_size">
              <img src="@/assets/img/icon/add.svg" />補卡申請
            </router-link>
            <router-link v-if="dayOffPermission" :to="{
              name: 'DayOffAdd',
            }" class="btn yellow l_size long_size">
              <img src="@/assets/img/icon/add.svg" />請假申請
            </router-link>
          </template>
          <!-- <a
            @click="forWork.event(clockType ? 'IN' : 'OUT')"
            href="javascript:;"
            v-if="compensatePermission"
            class="btn yellow l_size long_size"
          >
            <img src="@/assets/img/icon/add.svg" />
            因公{{ clockType ? "遲到" : "早退" }}
          </a> -->
          <button class="btn gray l_size long_size" @click="closeLightBox" v-if="!reason.showBtn">
            關閉
          </button>
        </div>
      </div>
    </LightBox>
    <!-- <LightBox :lightBoxSwitch="reason.lightBox" class="small">
       <div class="light_remind_text normal">
        <p><img src="@/assets/img/icon/warning.svg" /></p>
        <div class="light_box_title">打卡異常</div>
        <div class="select_box">
          <label class="select_main m_size">
            <select
              required
              v-model="abnormalData.abnormalValue"
              @change="abnormalData.abnormalSelectEvent"
            >
              <option value="another">自行填寫</option>
              <template v-if="!abnormalData.isFormatEarlyLateAlert">
                <template
                  v-for="(item, id) in abnormalData.abnormalSelect"
                  :key="id"
                >
                  <option :value="item.optionText">
                    {{ item.optionText }}
                  </option>
                </template>
              </template>
            </select>
            <b class="title">填寫原因</b>
            <ShowSvg name="arrow_b" />
          </label>
        </div>
        <div
          class="textarea_box full mt_1d5rem"
          v-if="abnormalData.abnormalValue === 'another'"
        >
          <label>
            <textarea
              name="overtimeRemark"
              cols="30"
              rows="10"
              v-model="storeClock.putClockRemarkParam.remark"
              maxlength="10"
            />

            <b class="title">填寫異常原因</b>
            <span class="textCount">
              {{ storeClock.putClockRemarkParam.remark.length ?? 0 }} / 10</span
            >
          </label>
        </div>
      </div>
      <div class="btn_box jcc">
        <button
          class="btn gray l_size"
          :class="{
            disabled: storeClock.putClockRemarkParam.remark.length <= 0,
          }"
          @click="sendReason"
        >
          送出
        </button>
      </div> 
    </LightBox> -->
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true" :phoneFull="true">
      <div class="light_remind_text normal pb0">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ storeClock.resultErrorMessage }}
        </p>
      </div>
      <template v-if="isGpsError">
        <div class="table_box scroll clock">
          <table>
            <thead>
              <tr>
                <th class="tc">打卡座標</th>
                <th :colspan="clockAddressesData?.length">可打卡地點</th>
              </tr>
            </thead>
            <tbody>
              <tr class="size_80">
                <td class="tc" data-name="打卡座標" v-if="
                  storeClock.postClockInParam.lng &&
                  storeClock.postClockInParam.lat &&
                  clockType
                ">
                  {{ storeClock.postClockInParam.lng }} ,
                  {{ storeClock.postClockInParam.lat }}
                </td>
                <td class="tc" data-name="打卡座標" v-else-if="
                  storeClock.postClockOutParam.lng &&
                  storeClock.postClockOutParam.lat &&
                  !clockType
                ">
                  {{ storeClock.postClockOutParam.lng }} ,
                  {{ storeClock.postClockOutParam.lat }}
                </td>
                <td class="tc" v-else>無座標</td>
                <template v-for="(data, id) in clockAddressesData" :key="id">
                  <td :data-name="id === 0 ? '可打卡地點' : ''">{{ data }}</td>
                </template>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
      <div class="btn_box jcc">
        <a href="javascript:;" class="btn deep l_size long_size" @click="remindLightBoxSwitch = false">
          關閉
        </a>
      </div>
    </LightBox>
    <LightBox :lightBoxSwitch="carRent.lightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <div class="light_box_title">{{ carRentMessage }}</div>
      </div>

      <div class="btn_box jcc">
        <a v-if="carRent.currentType !== 'remind'" href="javascript:;" class="btn red l_size long_size" @click="
          carRent.lightBoxSwitch = false;
        intCarRent();
        ">
          取消
        </a>
        <a href="javascript:;" class="btn search l_size long_size" @click="carEvent()">
          確認
        </a>
      </div>
    </LightBox>

    <!-- 尚有未歸還車輛 -->
    <LightBox :lightBoxSwitch="carRent.lightBox_remindToDropOffCar" :small="true">
      <div class="light_box_title tc">
        有尚未歸還車輛!!
      </div>
      <div class="light_remind_text normal tl">
        <div class="driverInfo">
          <p class="num">
            {{ dayjs(carRent.remindToDropOffCarItem.rentStartTime).format("YYYY/MM/DD HH:mm") }}
          </p>
          <p>時間:
            {{
              `${dayjs(carRent.remindToDropOffCarItem.rentStartTime).format(
                "YYYY/MM/DD HH:mm"
              )} - ${dayjs(carRent.remindToDropOffCarItem.rentEndTime).format("YYYY/MM/DD HH:mm")}`
            }}
          </p>
          <p>車牌: {{ carRent.remindToDropOffCarItem.carNumber }}</p>
          <p class="hasIcon">
            駕駛人員:
            {{ carRent.remindToDropOffCarItem.driverName === null ? "尚未指定" : carRent.remindToDropOffCarItem.driverName
            }}
            <u
              v-show="carRent.remindToDropOffCarItem?.driverHistory && carRent.remindToDropOffCarItem?.driverHistory?.length > 0">
              <ShowSvg name="detail" />
              <div class="sub">
                轉換歷程：
                <p v-for="(history, id) in carRent.remindToDropOffCarItem.driverHistory" :key="id">
                  {{ history.driverName }}
                  <br>
                  <span>
                    {{ `${dayjs(history.drivingStartTime).format("YYYY/MM/DD HH:mm")} ~
                    ${dayjs(history.drivingEndTime).format("YYYY/MM/DD HH:mm")}` }}
                  </span>
                </p>
              </div>
            </u>
          </p>
        </div>
      </div>
      <div class="btn_box jcc">
        <a href="javascript:;" class="btn red l_size long_size" @click="
          carRent.lightBox_remindToDropOffCar = false;
        carRent.currentType = '';
        ">
          關閉
        </a>
        <a href="javascript:;" class="btn mint_green l_size long_size" @click="carEvent()">
          還車申請
        </a>
      </div>
    </LightBox>

    <!-- 註銷申請 -->
    <LightBox :lightBoxSwitch="carRent.lightBox_rentDelete" :small="true">
      <div class="light_remind_text normal">
        <p><img src="@/assets/img/icon/warning.svg" /></p>
        <div class="light_box_title">註銷申請</div>

        <div class="textarea_box full" :class="{ type_red: errorMessage_rentDelete }">
          <label>
            <textarea name="overtimeRemark" cols="30" rows="10" v-model="vee_value" maxlength="200" />

            <b class="title">註銷理由</b>
            <span class="textCount"> {{ vee_value?.length ?? 0 }} / 200</span>

            <span class="remind_text" v-show="errorMessage_rentDelete">
              {{ errorMessage_rentDelete }}
            </span>
          </label>
        </div>
      </div>

      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="deleteConfirm()">是</button>
        <button class="btn gray l_size" @click="deleteClose()">否</button>
      </div>
    </LightBox>

    <LightBox :lightBoxSwitch="forWork.clockAmendLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/check-mark.svg" v-if="forWork.res?.data?.status" />
        <img src="@/assets/img/icon/warning.svg" v-else />
        <p>
          {{ forWork.text }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a href="javascript:;" class="btn deep l_size long_size" @click="forWork.clockAmendLightBoxSwitch = false">
          關閉
        </a>
      </div>
    </LightBox>

    <!-- 延長還車時間 -->
    <LightBox :lightBoxSwitch="carRent.lightBox_extendCar" :extendCar="true">
      <div class="light_remind_text">
        延長還車時間
      </div>
      <div class="timeSetting">
        <div class="time">
          <p>原定還車時間</p>
          <p>{{ dayjs(carRent.extendCar_data.rentEndTime).format("YYYY/MM/DD HH:mm") }}</p>
        </div>
        <div class="time">
          <p>延長還車時間</p>
          <p>{{ dayjs(carRent.extendCar_extendTime).format("YYYY/MM/DD HH:mm") }}</p>
          <a href="javascript:;" @click="extendTime('reset')">
            重設
            <ShowSvg name="reset" />
          </a>
        </div>
      </div>
      <div class="timePresets">
        <a href="javascript:;" @click="extendTime(1)">+ 1 小時</a>
        <a href="javascript:;" @click="extendTime(3)">+ 3 小時</a>
        <a href="javascript:;" @click="extendTime(5)">+ 5 小時</a>
        <a href="javascript:;" @click="extendTime(12)">+ 12 小時</a>
        <a href="javascript:;" @click="extendTime(24)">+ 24 小時</a>
      </div>
      <p v-if="carRent.extendCar_ShowErrorMessage" class="c_red">
        請選擇延長時間
      </p>
      <div class="btn_box jcc">
        <a href="javascript:;" class="btn mint_green l_size long_size" @click="postRentCarApplyExtend()">
          確認
        </a>
        <a href="javascript:;" class="btn l_size long_size" @click="
          carRent.lightBox_extendCar = false;
        ">
          取消
        </a>
      </div>
    </LightBox>

    <!-- 車輛狀況 -->
    <LightBox :lightBoxSwitch="carRent.lightBox_viewCar" :showCloseBtn="true" @closeLightBox="closeViewCarStatus"
      :small="true" class="rentCarStatus">
      <div class="light_box_title tc">車輛狀況</div>
      <div class="light_remind_text normal tl">
        <div class="carStatusBox">
          <!-- 公里數 -->
          <div class="row_type stop_event">
            <div class="row_title">公里數</div>
            <div class="text_box">
              <label class="text_main">
                <input type="text" v-model="rentCarStatus.currentDrive" />
              </label>
            </div>
          </div>
          <!-- 車子外觀 -->
          <div class="row_type">
            <p class="row_title">車子外觀</p>
            <div class="row_content wrap carAppearance">
              <div class="box" v-for="(dataUrl, index) in rentCarStatus.carAppearanceFiles" :key="index">
                <div class="file_area">
                  <div class="file_out">
                    <div class="file_box">
                      <div class="file_main">
                        <p class="name">附檔</p>
                        <div>
                          <label>
                            <input type="file" name="fileInput" disabled accept=".jpg,.jpeg,.png,.gif,.pdf" />
                            <a :href="dataUrl" target="_blank" class="useImg">
                              <img class="showImg" :src="dataUrl" />
                            </a>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- 是否刮傷 -->
          <div class="row_type stop_event">
            <p class="row_title">車子是否刮傷</p>
            <div class="row_content">
              <div class="radio_box stop_event">
                <div class="radio_main">
                  <label>
                    <input type="radio" :value="true" v-model="rentCarStatus.isScratch" />
                    <b />
                    是
                  </label>

                  <label>
                    <input type="radio" :value="false" v-model="rentCarStatus.isScratch" />
                    <b />
                    否
                  </label>
                </div>
              </div>
            </div>
          </div>
          <!-- 油量 -->
          <div class="row_type stop_event">
            <div class="row_title">油箱油量</div>
            <div class="row_content">
              <div class="radio_box ">
                <div class="radio_main">
                  <label v-for="item in dropdown_gasTank" :key="item.value">
                    <input type="radio" :value="item.value" v-model="rentCarStatus.gasTankStatus" />
                    <b />
                    {{ item.text }}
                  </label>
                </div>
              </div>
            </div>
          </div>
          <!-- 填寫狀態 -->
          <div class="row_type">
            <div class="row_title">填寫資料不符內容</div>
            <div class="textarea_box">
              <label>
                <textarea name="carAbnormal" cols="30" rows="10" v-model="data_postCarAbn.carAbnormal"
                  maxlength="200" />
                <span class="textCount"> {{ data_postCarAbn.carAbnormal?.length ?? 0 }} / 200</span>
              </label>
            </div>
          </div>
          <!-- 圖檔上傳 -->
          <div class="row_type">
            <div class="row_title">上傳圖檔</div>
            <div class="row_subTitle">若車輛外觀與系統顯示資料不符(如有碰撞或損壞等情況)，請務必上傳現場車輛照片作為佐證，以利後續處理。</div>
            <ImageUploadMultiple v-model="imageFiles" />
          </div>
        </div>
      </div>
      <div class="btn_box jcc">
        <button type="button" class="btn yellow l_size" :class="{ disabled: !canSubmitCarAbnormal }"
          :disabled="!canSubmitCarAbnormal" @click="handlePostCarAbnormal">
          <ShowSvg name="send"></ShowSvg>
          送出
        </button>
        <button type="button" class="btn gray l_size" @click="closeViewCarStatus">關閉</button>
      </div>
    </LightBox>

    <!-- 新增同車人員 -->
    <LightBox :lightBoxSwitch="carRent.lightBox_addFellowPassenger" :showCloseBtn="true"
      @closeLightBox="closeAddFellowPassenger" :small="true" class="rentCarStatus">
      <div class="light_box_title tc">新增同車人員</div>
      <div class="light_remind_text normal tl">

        <FieldArray name="passenger" v-slot="{ push, remove, update }">
          <template v-for="(pass, index) in values.passenger" :key="index">
            <div class="select_box right_icon" :class="{ type_red: errors[`passenger[${index}]`] }">
              <label class="select_main">
                <Field as="select" :name="`passenger[${index}]`" required>
                  <option value="">請選擇</option>
                  <option v-for="people in getPassengerOptions(index)" :key="people.value" :value="people.value">
                    {{ people.text }}
                  </option>
                </Field>
                <b class="title">同車人員{{ index + 1 }}</b>
                <ShowSvg name="arrow_b"></ShowSvg>
              </label>
              <span v-show="errors[`passenger[${index}]`]" class="remind_text">
                {{ errors[`passenger[${index}]`] }}
              </span>
              <a href="javascript:;" class="icon" @click="remove(index)" v-if="values.passenger.length > 1">
                <ShowSvg name="remove"></ShowSvg>
              </a>
            </div>
          </template>
          <button type="button" v-if="values.passenger.length < dropdownFellowPassengers.length"
            class="btn addPassenger c_main" @click="push('')">
            <span>+ 新增</span>
          </button>
        </FieldArray>

      </div>
      <div class="btn_box jcc">
        <button type="button" class="btn yellow l_size" @click="handlePostFellowPassenger">
          <ShowSvg name="send"></ShowSvg>
          送出
        </button>
        <button type="button" class="btn gray l_size" @click="closeAddFellowPassenger">關閉</button>
      </div>
    </LightBox>

    <!-- 共用成功提醒訊息 -->
    <LightBox :lightBoxSwitch="successLightBox.show" :small="true">
      <div class="light_remind_text normal">
        <p><img src="@/assets/img/icon/check-mark.svg" /></p>
        <p>{{ successLightBox.message }}</p>
      </div>

      <div class="btn_box jcc">
        <button class="btn deep l_size long_size" @click="closeSuccessLightBox">
          關閉
        </button>
      </div>
    </LightBox>

    <!-- 顯示錯誤訊息 -->
    <LightBox :lightBoxSwitch="showErrorLightBox" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ message_error }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a href="javascript:;" class="btn deep l_size long_size"
          @click="(showErrorLightBox = false), (message_error = '')">
          關閉
        </a>
      </div>
    </LightBox>

    <div class="dashboardBox">
      <div class="generally" :class="{
        director: routeLimit_WorkflowItem && routeLimit_WorkflowItem.isUpdate,
      }">
        <!-- 借車通知 -->
        <div class="card rentCar" v-if="storeCarRent.data_rentCarStatus.length > 0">
          <p class="title">借車狀態</p>
          <div class="carRent">
            <div class="driverBox" v-for="(item, index) in storeCarRent.data_rentCarStatus" :key="item.rentCarId">
              <div class="driverInfo">
                <p class="num">
                  <span>
                    {{ dayjs(item.rentStartTime).format("YYYY/MM/DD HH:mm") }}
                  </span>
                  <span class="c_out" :class="{ 'c_main': item.rentCarStatus.includes('成功') }">
                    {{ item.rentCarStatus }}
                  </span>
                </p>
                <p>時間:
                  {{
                    `${dayjs(item.rentStartTime).format(
                      "YYYY/MM/DD HH:mm"
                    )} - ${dayjs(
                      (item.isExtendRentCar && item.isExtendRentCarApprove) ?
                        item.extendRentEndTime :
                        item.rentEndTime
                    ).format("YYYY/MM/DD HH:mm")}`
                  }}
                </p>
                <!-- <p v-if="item.isExtendRentCar && item.isExtendRentCarApprove">延長時間: {{
                  `${dayjs(item.rentStartTime).format(
                    "YYYY/MM/DD HH:mm"
                  )} - ${dayjs(item.extendRentEndTime).format("YYYY/MM/DD HH:mm")}`
                }}</p> -->
                <p v-if="item.isRentCarSuccess">車牌: {{ item.carNumber }}</p>
                <p v-if="item.isRentCarSuccess">油量: {{ item.lastGasTankStatusName }}</p>
                <p v-if="item.fellowPassengers?.length > 0">同車人員: {{
                  item.fellowPassengers?.map(p => p.employeeName).join(', ')
                }}
                </p>
                <p class="hasIcon">
                  駕駛人員:
                  {{ item.driverName === null ? "尚未指定" : item.driverName }}
                  <u v-show="item?.driverHistory && item?.driverHistory?.length > 0">
                    <ShowSvg name="detail"></ShowSvg>
                    <div class="sub">
                      轉換歷程：
                      <p v-for="(history, id) in item.driverHistory" :key="id">
                        {{ history.driverName }}
                        <br>
                        <span>
                          {{ `${dayjs(history.drivingStartTime).format("YYYY/MM/DD HH:mm")} ~
                          ${dayjs(history.drivingEndTime).format("YYYY/MM/DD HH:mm")}` }}
                        </span>
                      </p>
                    </div>
                  </u>
                </p>

                <div class="btn_area">
                  <!-- 借車審核尚未通過 -->
                  <a v-if="carStatusBtn('取消借車單申請，外出單保留', item)" href="javascript:;" class="changeBtn r"
                    @click="carDialog('goOutCancelRentCar', item?.gooutId)">
                    取消借車單申請，外出單保留
                  </a>
                  <a v-else-if="carStatusBtn('取消借車', item)" href="javascript:;" class="changeBtn r"
                    @click="carDialog('cancelRentCar', item?.rentCarApplyId)">
                    取消借車
                  </a>

                  <!-- 借車審核通過 -->
                  <a v-if="carStatusBtn('還車申請', item)" href="javascript:;" class="changeBtn full gn"
                    @click="carDialog('returnCar', item?.rentCarApplyId)">
                    還車申請
                  </a>
                  <a v-if="carStatusBtn('成為駕駛', item)" href="javascript:;" class="changeBtn y"
                    @click="carDialog('changeDriver', item.rentCarId)">
                    <ShowSvg name="convert"></ShowSvg>
                    成為駕駛
                  </a>
                  <a v-if="carStatusBtn('取消還車', item)" href="javascript:;" class="changeBtn r"
                    @click="carDialog('dropCancel', item?.dropOffCarApplyId)">
                    取消還車
                  </a>
                  <a v-if="carStatusBtn('註銷借車', item)" href="javascript:;" class="changeBtn gy"
                    @click="carDialog('rentDelete', item?.rentCarApplyId)">
                    <ShowSvg name="dateDel"></ShowSvg>
                    註銷借車
                  </a>
                  <router-link v-if="carStatusBtn('註銷檢視', item)" :to="{
                    name: 'CarRentView_Cancel',
                    params: {
                      id_rent: item.rentCarApplyId,
                      id_cancel: item.cancelRentCarApplyId,
                    },
                  }" class="changeBtn gy">
                    <ShowSvg name="detail" />
                    註銷檢視
                  </router-link>
                  <a v-if="carStatusBtn('新增同車人員', item)" href="javascript:;" class="changeBtn gy"
                    @click="openAddFellowPassenger(item)">
                    新增同車人員
                  </a>
                  <a v-if="carStatusBtn('查看車況', item)" href="javascript:;" class="changeBtn gy"
                    @click="openViewCarStatus(item)">
                    查看車輛狀況
                  </a>
                  <a v-if="carStatusBtn('延長借車', item)" href="javascript:;" class="changeBtn gy" @click="
                    carRent.extendCar_data = item;
                  carRent.lightBox_extendCar = true;
                  carRent.extendCar_extendTime = item.rentEndTime;
                  ">
                    <ShowSvg name="clock-wide"></ShowSvg>
                    延長借車
                  </a>
                  <a v-if="carStatusBtn('取消延長借車', item)" href="javascript:;" class="changeBtn r"
                    @click="delRentCarApplyExtend(item.rentCarApplyExtendId)">
                    取消延長借車
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- 打卡 -->
        <div class="card punchInformation">
          <p class="title">打卡</p>
          <div class="info">
            <div class="punchBox">
              <a href="javascript:;" class="work" @click="getGPS('clockIn')" :class="{
                stop_event:
                  storeClock.resultClock?.info?.clockInDate || isFreeClock,
              }">
                <p>上班打卡</p>
                <p v-if="isFreeClock" class="state none">免打卡</p>
                <p v-else class="state" :class="{
                  error: clockMessage.clockInError,
                  none: clockMessage.clockIn == '未打卡',
                  load: clockMessage.clockIn == '讀取中...',
                }">
                  {{ clockMessage.clockIn }}
                </p>
              </a>
              <div class="remindBox">
                <p>{{ handleClockIn }}</p>
                <p v-if="handleWorkOverTimeStart">
                  {{ handleWorkOverTimeStart }}
                </p>
              </div>
            </div>
            <div class="time">
              <p>
                {{ storeAccount.systemTime.year }}/{{
                  storeAccount.systemTime.month
                }}/{{ storeAccount.systemTime.date }}
                {{ storeAccount.systemTime.cnDate }}
              </p>
              <p class="num">
                {{ storeAccount.systemTime.hour }}:{{
                  storeAccount.systemTime.min
                }}:{{ storeAccount.systemTime.sec }}
              </p>
            </div>
            <div class="punchBox">
              <a href="javascript:;" class="offWork" @click="getGPS('clockOut')" :class="{ stop_event: isFreeClock }">
                <p>下班打卡</p>
                <p v-if="isFreeClock" class="state none">免打卡</p>
                <p v-else class="state" :class="{
                  error: clockMessage.clockOutError,
                  none: clockMessage.clockOut == '未打卡',
                  load: clockMessage.clockOut == '讀取中...',
                }">
                  {{ clockMessage.clockOut }}
                </p>
              </a>
              <div class="remindBox">
                <p>{{ handleClockOut }}</p>
                <p v-if="handleWorkOverTimeEnd">{{ handleWorkOverTimeEnd }}</p>
              </div>
            </div>
          </div>
        </div>
        <!-- 通知訊息 -->
        <div class="card message">
          <p class="title">
            通知訊息
            <router-link :to="{
              name: 'WorkflowRecord',
              params: {
                workflowType: '00',
              },
            }">
              more<ShowSvg name="arrow_rc"></ShowSvg>
            </router-link>
          </p>
          <div class="list">
            <div class="listTag">
              <div class="tag" :class="{ focus: messageTag === 'work' }" @click="getMessage('work')">
                出勤
              </div>
              <div class="tag" :class="{ focus: messageTag === 'rent' }" @click="getMessage('rent')">
                租借
              </div>
            </div>
            <div class="ulTitle">
              <div class="infoLeft">
                <div class="time">簽核時間/人員</div>
                <div class="type">申請類別/時間</div>
              </div>
              <div class="schedule">簽核進度</div>
            </div>
            <ul>
              <template v-if="message.length > 0 && messageTag === 'work'">
                <template v-for="(item, id) in message" :key="id">
                  <li v-if="id < 10">
                    <router-link :to="{
                      name: 'WorkflowRecord',
                      params: {
                        workflowType: item.workflowType ?? '00',
                      },
                    }">
                      <div class="infoLeft">
                        <div class="time">
                          <p class="num">
                            {{ item.confirmDate }} {{ item.confirmTime }}
                          </p>
                          <p class="name">
                            {{ item.flowRoldName }}
                            <!-- <b :class="item.isApprove ? 'agree' : 'disagree'"></b> -->
                          </p>
                        </div>
                        <div class="type showWorkflowType" :class="{
                          holiday:
                            item.workflowTypeNameInfoRemark &&
                            item.workflowTypeName == '請假',
                        }">
                          <div class="tag" :class="{
                            A: item.workflowType == '04', // 補卡
                            B:
                              item.workflowType == '05' ||
                              item.workflowType == '12', // 加班
                            C:
                              item.workflowType == '07' ||
                              item.workflowType == '11', // 請假
                            D:
                              item.workflowType == '08' ||
                              item.workflowType == '13', // 外出
                            E: item.workflowType == '09', // 排休
                          }">
                            {{ item.workflowTypeName }}
                            <span class="stamp" v-if="item.workflowTypeNameInfoRemark">
                              {{ item.workflowTypeNameInfoRemark }}
                            </span>
                          </div>

                          <p class="range">{{ item.workflowTypeNameInfo }}</p>
                        </div>
                      </div>
                      <div class="schedule" :class="{
                        f: item.schedule == 0,
                        n: item.schedule == 2,
                      }">
                        <p>
                          <template v-if="item.schedule == 0">完成簽核</template>
                          <template v-if="item.schedule == 1">簽核中</template>
                          <template v-if="item.schedule == 2">駁回</template>
                        </p>
                      </div>
                    </router-link>
                  </li>
                </template>
              </template>
              <template v-else-if="message.length > 0 && messageTag === 'rent'">
                <template v-for="(item, id) in message" :key="id">
                  <li v-if="id < 10">
                    <router-link :to="{
                      name: 'WorkflowRecord',
                      params: {
                        workflowType: item.workflowType ?? '00',
                      },
                    }">
                      <div class="infoLeft">
                        <div class="time">
                          <p class="num">
                            {{ item.confirmDate }}
                          </p>
                          <p class="name">
                            {{ item.flowRoldName }}
                            <!-- <b :class="item.isApprove ? 'agree' : 'disagree'"></b> -->
                          </p>
                        </div>
                        <div class="type showWorkflowType">
                          <div class="tag" :class="{
                            F: item.workflowType == '14', // 出借車
                            G: item.workflowType == '15', // 歸還車
                            H: item.workflowType == '16', // 出借會議室
                            I: item.workflowType == '17', // 出借車駐銷
                            J: item.workflowType == '18', // 出借會議室駐銷
                          }">
                            {{ item.workflowTypeName }}
                          </div>

                          <p class="range">
                            {{
                              item.dropOffTime
                                ? item.dropOffTime
                                : item.workflowTypeNameInfo
                            }}
                          </p>
                        </div>
                      </div>
                      <div class="schedule" :class="{
                        f: item.applyStatusName == '同意',
                        n: item.applyStatusName == '駁回',
                      }">
                        <p>
                          {{ item.applyStatusName }}
                        </p>
                      </div>
                    </router-link>
                  </li>
                </template>
              </template>
              <li class="noDataText" v-else></li>
            </ul>
          </div>
        </div>
        <!-- 等候簽核 -->
        <div class="card approved1" v-if="routeLimit_WorkflowItem && routeLimit_WorkflowItem.isUpdate">
          <p class="title">
            等候簽核
            <router-link :to="{
              name: 'WorkflowItemList',
              params: { workFlowType: '04', companyId: 0 },
            }">
              more<ShowSvg name="arrow_rc"></ShowSvg>
            </router-link>
          </p>
          <div class="card">
            <div class="tab">
              <a v-for="(data, id) in workflowItemData.count" href="javascript:;" @click="getWorkflowData(data[0])"
                :class="{ focus: applyTab === data[0] }">
                <p>{{ data[1][0] }}</p>
                <b>{{ data[1][1] }}</b>
              </a>
            </div>
            <ul :class="`t${applyTab}`">
              <li :class="{
                noDataTextF: workflowItemData.count.get(applyTab)[1] <= 0,
              }">
                <p>申請日期</p>
                <template v-if="applyTab == '10'">
                  <p>申請資訊</p>
                </template>
                <template v-else>
                  <p>
                    <template v-if="applyTab == '04'">補卡類型/時間</template>
                    <template v-if="applyTab == '05'">加班時間</template>
                    <template v-if="applyTab == '07'">請假類型/時間</template>
                    <template v-if="applyTab == '08'">外出時間</template>
                    <template v-if="applyTab == '09'">排休時間</template>
                    <template v-if="
                      applyTab == '11' || applyTab == '12' || applyTab == '13'
                    ">註銷類型/時間</template>
                  </p>
                  <p>申請人</p>
                </template>
                <p class="say" v-if="applyTab !== '09' && applyTab !== '10'">
                  申請說明
                </p>
                <p></p>
              </li>
              <template v-if="
                workflowItemData.count.get(applyTab)[1] > 0 ||
                workflowItemData.count.get(applyTab)[1] === '9+'
              ">
                <template v-for="(item, id) in workflowItemData.unchecked" :key="id">
                  <li v-if="applyTab === item.type || item.isCancel">
                    <p>
                      {{ item.isCancel ? item.cancelApplyDate : item.time }}
                    </p>
                    <template v-if="applyTab == '10'"> </template>
                    <template v-else>
                      <div class="type">
                        <template v-if="applyTab == '04'">
                          <p class="applyTime">{{ item.time }}</p>
                          <span class="cardType" :class="{
                            c_main: item.clockAmend == 'IN',
                            c_out: item.clockAmend == 'OUT',
                          }">
                            <template v-if="item.clockAmend == 'IN'">上班</template>
                            <template v-if="item.clockAmend == 'OUT'">下班</template>
                          </span>
                          <p class="clockTime" :class="{ out: item.clockAmend == 'OUT' }">
                            {{ item.clockTime }}
                          </p>
                        </template>
                        <template v-if="applyTab == '05'">
                          <p class="applyTime">
                            {{ item.time }}
                          </p>
                          <span class="cardType c_add">加班時間</span>
                          <p class="clockTime">
                            {{ item.workOvertimeDate }}/{{
                              item.workOvertimeTime
                            }}
                            ~ {{ item.workOvertimeEndDate }}/{{
                              item.workOvertimeEndTime
                            }}
                          </p>
                        </template>
                        <template v-if="applyTab == '07'">
                          <p class="applyTime">
                            {{ item.time }}
                            <span class="cardType">{{ item.leaveName }}</span>
                          </p>
                          <span class="cardType c_holiday">請假時間</span>
                          <p class="clockTime">
                            {{ item.leaveStartDate }}/{{
                              item.leaveStartTime
                            }}
                            ~ {{ item.leaveEndDate }}/{{ item.leaveEndTime }}
                          </p>
                        </template>
                        <template v-if="applyTab == '08'">
                          <p class="applyTime">{{ item.time }}</p>
                          <span class="cardType goOut">外出時間</span>
                          <p class="clockTime">
                            {{ item.gooutStartDate }}/{{
                              item.gooutStartTime
                            }}
                            ~ {{ item.gooutEndDate }}/{{ item.gooutEndTime }}
                          </p>
                        </template>
                        <template v-if="applyTab == '09'">
                          <p class="applyTime">{{ item.time }}</p>
                          <span class="cardType res">排休時間</span>
                          <p class="clockTime">
                            {{ item.restStartDate }}/{{ item.restStartTime }} ~
                            {{ item.restEndDate }}/{{ item.restEndTime }}
                          </p>
                        </template>
                        <template v-if="item.isCancel">
                          <span class="cardType c_main">
                            {{ workflowItemData.count.get(item.type)[0] }}
                          </span>
                          <p class="clockTime">
                            {{ item.cancelAppointDate }}
                          </p>
                        </template>
                      </div>
                    </template>

                    <div class="info">
                      <p class="com">{{ item.company }}</p>
                      <p>{{ item.unit }} / {{ item.name }}</p>
                    </div>
                    <div class="say" v-if="applyTab !== '09' || applyTab !== '10'">
                      {{ item.isCancel ? item.cancelRemark : item.clockRemark }}
                    </div>
                    <p>
                      <router-link :to="{
                        name: 'WorkflowItemList',
                        params: {
                          workFlowType: applyTab,
                          companyId: item.companyId,
                          isCancel: item.isCancel ? 1 : null,
                        },
                      }">
                        <ShowSvg name="apply"></ShowSvg>
                        簽核
                      </router-link>
                    </p>
                  </li>
                </template>
              </template>
              <li class="noDataText" v-else></li>
            </ul>
          </div>
        </div>
        <!-- 租借簽核 -->
        <div class="card approved2" v-if="routeLimit_WorkflowRent && routeLimit_WorkflowRent.isUpdate">
          <p class="title">
            租借簽核
            <router-link :to="{
              name: 'WorkflowItem_Rent',
            }">
              more<ShowSvg name="arrow_rc"></ShowSvg>
            </router-link>
          </p>
          <div class="card">
            <div class="tab">
              <a v-for="(data, id) in workflowRentData.count" href="javascript:;" @click="applyTab2 = data[0]"
                :class="{ focus: applyTab2 === data[0] }">
                <p>{{ data[1][0] }}</p>
                <b>{{ data[1][1] }}</b>
              </a>
            </div>
            <ul :class="`t${applyTab2}`">
              <li :class="{
                noDataTextF: workflowRentData.count.get(applyTab2)[1] <= 0,
              }">
                <p>申請日期</p>
                <p>租借時間</p>
                <p>申請人</p>
                <p class="say">
                  {{
                    applyTab2 === "17" || applyTab2 === "18"
                      ? "註銷說明"
                      : "申請說明"
                  }}
                </p>
                <p></p>
              </li>
              <template v-if="
                workflowRentData.count.get(applyTab2)[1] > 0 ||
                workflowRentData.count.get(applyTab2)[1] === '9+'
              ">
                <template v-for="(item, id) in focusWorkflowRentData" :key="id">
                  <!------------------------------------------------>
                  <li>
                    <p>
                      {{ dayjs(item.applyDate).format("YYYY/MM/DD") }}
                    </p>
                    <div class="type">
                      <span class="cardType c_main">租借時間</span>
                      <p class="clockTime">
                        {{
                          `${dayjs(item.rentStartTime).format(
                            "YYYY/MM/DD/HH:mm"
                          )}
                        ~${dayjs(item.rentEndTime).format("YYYY/MM/DD/HH:mm")}`
                        }}
                      </p>
                    </div>
                    <div class="info">
                      <p class="com">{{ item.companyName }}</p>
                      <p>
                        {{ `${item.departmentName} / ${item.employeeName}` }}
                      </p>
                    </div>
                    <div class="say">
                      {{ item.applyRemark }}
                    </div>
                    <p>
                      <a href="javascript:;" @click="linkToWorkflowRent(item.workflowType)">
                        <ShowSvg name="apply"></ShowSvg>
                        簽核
                      </a>
                    </p>
                  </li>
                  <!------------------------------------------------>
                </template>
              </template>
              <li class="noDataText" v-else></li>
            </ul>
          </div>
        </div>
      </div>
      <div class="announcementArea">
        <!-- 公告訊息 -->
        <div class="card news" v-if="routeLimit_Announcement && routeLimit_Announcement.isRead">
          <p class="title">
            公告訊息
            <router-link :to="{
              name: 'Announcement',
            }">
              more<ShowSvg name="arrow_rc"></ShowSvg>
            </router-link>
          </p>
          <div class="list">
            <ul>
              <template v-if="news.length > 0">
                <li v-for="item in news">
                  <router-link :to="{
                    name: 'AnnouncementView',
                    params: { announcementId: item.announcementId },
                  }">
                    <span>{{
                      dateFactory.dateFormatWithZero(new Date(item.startDate))
                    }}</span>
                    <b>{{ item.departmentName }}</b>
                    <p>{{ item.announcementTitle }}</p>
                  </router-link>
                </li>
              </template>
              <li class="noDataText" v-else></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import "@/assets/scss/dashboard.scss";
import "@/assets/scss/clock.scss";
import { ref, onMounted, computed, onUnmounted, watch, nextTick } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import ImageUploadMultiple from "@/components/ImageUploadMultiple.vue";
import { useStoreClock } from "@/store/clock";
import { useStoreAccount } from "@/store/account";
import { useStoreWorkflowItem } from "@/store/workflowItem";
import { useWorkflowRentStore } from "@/store/workflowItem/rent.js";
import { useStoreAnnouncement } from "@/store/announcement";
import { useStoreEmployee } from "@/store/employee";
import { useStoreCompanyOption } from "@/store/companyOptionDetail";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreAttendance } from "@/store/attendance";
import { useCarRentStore } from "@/store/rent/rent_car.js";
import { useStoreGoOut } from "@/store/BusinessTrip";
import { useRoute, useRouter } from "vue-router";
import { useCloned } from "@vueuse/core";
import dayjs, { Dayjs } from "dayjs";
import { routeInfo, useGeolocation, dateFactory } from "@/assets/js/common";
import LightBox from "@/components/LightBox.vue";
import { Loader } from "@googlemaps/js-api-loader";
import { useField, Form, Field, FieldArray, useForm } from "vee-validate";
import * as Yup from "yup";

import { storeToRefs } from "pinia";

defineProps({
  title: String,
});

// 檢視權限
const routeLimit_WorkflowItem = computed(() =>
  routeInfo.value.find((item) => item.menuName === "WorkflowItemList")
);
const routeLimit_WorkflowRent = computed(() =>
  routeInfo.value.find((item) => item.menuName === "WorkflowItem_Rent")
);
const routeLimit_Announcement = computed(() =>
  routeInfo.value.find((item) => item.menuName === "Announcement")
);

const type = true;
const messageTag = ref("work");
const message = ref([]);
const news = ref([]);
const apply = ref([]);
const applyTab = ref("04");
const applyTab2 = ref("14");
const storeClock = useStoreClock();
const storeAccount = useStoreAccount();
const storeWorkflowItem = useStoreWorkflowItem();
const storeWorkflowRent = useWorkflowRentStore();
const storeAnnouncement = useStoreAnnouncement();
const storeEmployee = useStoreEmployee();
const storeOption = useStoreCompanyOption();
const storeDropdowns = useStoreDropdowns();
const storeAttendance = useStoreAttendance();
const storeCarRent = useCarRentStore();
const storeGoOut = useStoreGoOut();
const route = useRoute();
const router = useRouter();
const clockMessage = ref({
  clockIn: "讀取中...",
  clockOut: "讀取中...",
  clockInError: false,
  clockOutError: false,
  clockInMessage: "",
  clockOutMessage: "",
});
const workflowItemData = ref({
  unchecked: [],
  count: new Map([
    ["04", ["補卡", 0]],
    ["05", ["加班", 0]],
    ["07", ["請假", 0]],
    ["08", ["外出", 0]],
    ["09", ["排休", 0]],
    ["10", ["帳號", 0]],
    ["11", ["註銷請假", 0]],
    ["12", ["註銷加班", 0]],
    ["13", ["註銷外出", 0]],
  ]),
});
const workflowRentData = ref({
  count: new Map([
    ["14", ["借車", 0, []]], // <--unchecked資料在count.get("14")[2]裡面
    ["15", ["還車", 0, []]],
    ["16", ["出借會議室", 0, []]],
    ["17", ["註銷借車", 0, []]],
    ["18", ["註銷會議室", 0, []]],
  ]),
});

// 油箱選項列表
const dropdown_gasTank = [
  {
    "value": "01",
    "text": "滿",
    "remark": null
  },
  {
    "value": "02",
    "text": "3/4",
    "remark": null
  },
  {
    "value": "03",
    "text": "2/4",
    "remark": null
  },
  {
    "value": "04",
    "text": "1/4",
    "remark": null
  }
]

// 檔案資料
const int_imageFiles = ref([
  {
    fileName: "",
    fileString: "",
    fileUrl: "",
    fileTypeStop: false,
    fileSizeStop: false,
  },
]);
const { cloned: imageFiles, sync: intImageFiles } = useCloned(int_imageFiles);

const reason = ref({
  lightBox: false,
  showBtn: false,
});
const remindLightBoxSwitch = ref(false);
let erpUserInfo = null;

const compensatePermission = computed(
  () =>
    routeInfo.value.find((item) => item.menuName === "CompensateList")
      ?.isCreate
);
const dayOffPermission = computed(
  () =>
    routeInfo.value.find((item) => item.menuName === "DayOffList")?.isCreate
);
const OvertimePermission = computed(
  () =>
    routeInfo.value.find((item) => item.menuName === "OvertimeList")
      ?.isCreate
);
const isLatePenalty = computed(
  () => JSON.parse(localStorage.getItem("erpUserInfo")).isLatePenalty
);
const isFreeClock = computed(
  () => JSON.parse(localStorage.getItem("erpUserInfo")).isFreeClock
);
const ipAddress = ref("");
const isGpsError = ref(false);
const clockAddressesData = ref(
  JSON.parse(localStorage.getItem("erpUserInfo"))?.clockAddresses?.map(
    (item) => item.address
  )
);

const isPartTime = computed(() => JSON.parse(localStorage.getItem("erpUserInfo")).isPartTime);

// 顯示應打卡時間及加班時間
const handleClockIn = computed(() => {
  if (Object.keys(storeAttendance.resultShiftTime).length === 0) {
    return "應打卡時間讀取中...";
  }
  let clockInText = "";

  if (storeAttendance.resultShiftTime.isClockInFree === true) {
    clockInText = "免打上班卡";
  } else if (isPartTime.value) {
    clockInText = ""
  } else {
    clockInText = `上班打卡時間: ${dayjs(
      storeAttendance.resultShiftTime.clockInDate
    ).format("HH:mm")}`;
  }
  return clockInText;
});
const handleClockOut = computed(() => {
  if (Object.keys(storeAttendance.resultShiftTime).length === 0) {
    return "應打卡時間讀取中...";
  }
  let clockOutText = "";
  if (storeAttendance.resultShiftTime.isClockOutFree === true) {
    clockOutText = "免打下班卡";
  } else if (isPartTime.value) {
    clockOutText = ""
  } else {
    clockOutText = `下班打卡時間: ${dayjs(
      storeAttendance.resultShiftTime.clockOutDate
    ).format("HH:mm")}`;
  }
  return clockOutText;
});
const handleWorkOverTimeStart = computed(() => {
  if (storeAttendance?.resultShiftTime?.workovertimeStart) {
    return `班前加班時間: ${dayjs(
      storeAttendance.resultShiftTime.workovertimeStart
    ).format("HH:mm")}`;
  } else {
    return "";
  }
});
const handleWorkOverTimeEnd = computed(() => {
  if (storeAttendance?.resultShiftTime?.workovertimeEnd) {
    return `班後加班時間: ${dayjs(
      storeAttendance.resultShiftTime.workovertimeEnd
    ).format("HH:mm")}`;
  } else {
    return "";
  }
});

// 借車詳情
const { param_postCarAbnormal: data_postCarAbn } = storeToRefs(storeCarRent);

// 錯誤訊息彈窗
const message_error = ref("");
const showErrorLightBox = ref(false);

// 共用成功提醒視窗
const successLightBox = ref({
  show: false,
  message: "",
  onClose: null,
});

onUnmounted(() => {
  storeAccount.$reset();
  storeClock.$reset();
  storeWorkflowItem.$reset();
  storeAnnouncement.$reset();
  storeEmployee.$reset();
  storeOption.$reset();
});

onMounted(async () => {
  erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));
  document.querySelector("body").classList.add("loading");

  storeWorkflowItem.$reset();

  // 打卡事件事前準備
  await storeClock.actionGetGoogleKey();

  // 時鐘事件
  await storeAccount.actionGetCurrentTimeAsync();
  storeAccount.actionGetSystemTimeAsync();
  const clock = setInterval(() => {
    storeAccount.resultCurrentTime = dayjs();
    storeAccount.actionGetSystemTimeAsync();
    if (route.name !== "Index") {
      clearInterval(clock);
    }
  }, 1000);

  // 抓打卡時間
  storeClock.getClockParam.companyId = erpUserInfo.companyId;
  storeClock.getClockParam.departmentId = erpUserInfo.departmentId;
  storeClock.getClockParam.employeeId = erpUserInfo.employeeId;
  storeClock.getClockParam.searchYear = parseInt(
    storeAccount.systemTime.year
  );
  storeClock.getClockParam.searchMonth = parseInt(
    storeAccount.systemTime.month
  );
  storeClock.getClockParam.searchDate = `${parseInt(
    storeAccount.systemTime.year
  )}-${parseInt(storeAccount.systemTime.month)}-${parseInt(
    storeAccount.systemTime.date
  )}`;

  // 抓應打卡時間、是否免打卡，以及是否有班前/班後加班
  storeAttendance.getShiftTimeParam.employeeId = erpUserInfo.employeeId;
  storeAttendance.getShiftTimeParam.date = dayjs(erpUserInfo.loginTime).format(
    "YYYY-MM-DD"
  );
  await storeAttendance.actionGetShiftTimeAsync();

  // 抓借車通知
  await storeCarRent.getRentCarStatus();

  // 提醒還車
  if (storeCarRent.data_rentCarStatus?.length > 0) {

    const dropOffCar = storeCarRent.data_rentCarStatus.find(item => {
      //還車提醒要是true，且非已申請註銷或非註銷駁回
      return item.remindToDropOffCar && (!item.cancelRentCarApplyId || !item.isCancelRentCar)
    });
    if (dropOffCar) {
      carRent.value.remindToDropOffCarItem = dropOffCar;
      carRent.value.lightBox_remindToDropOffCar = true;
      carRent.value.currentType = 'returnCar';
    }
  }

  await Promise.all([
    storeClock.actionGetClockAsync(),
    clockRender(),
    storeDropdowns.actionGetDropdownCompanyAsync(), // 抓等候簽核資料
  ]);

  // 抓等候簽核資料
  if (storeDropdowns.resultErrorMessage !== "") {
    remindLightBoxSwitch.value = true;
    document.querySelector("body").classList.remove("loading");
    return;
  }

  workflowItemData.value = {
    unchecked: [],
    count: new Map([
      ["04", ["補卡", 0]],
      ["05", ["加班", 0]],
      ["07", ["請假", 0]],
      ["08", ["外出", 0]],
      ["09", ["排休", 0]],
      ["10", ["帳號", 0]],
      ["11", ["註銷請假", 0]],
      ["12", ["註銷加班", 0]],
      ["13", ["註銷外出", 0]],
    ]),
  };

  await storeWorkflowItem.actionGetWorkflowItemWaitCountAsync();
  for (let i in storeWorkflowItem.resultWorkflowItemWaitCountAsync.info) {
    switch (i) {
      case "clockAmendCount":
        workflowItemData.value.count.get("04")[1] =
          storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i] >= 10
            ? "9+"
            : storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i];
        break;
      case "gooutCount":
        workflowItemData.value.count.get("08")[1] =
          storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i] >= 10
            ? "9+"
            : storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i];
        break;
      case "leaveCount":
        workflowItemData.value.count.get("07")[1] =
          storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i] >= 10
            ? "9+"
            : storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i];
        break;
      case "workOvertimeCount":
        workflowItemData.value.count.get("05")[1] =
          storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i] >= 10
            ? "9+"
            : storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i];
        break;
      case "employeeCount":
        workflowItemData.value.count.get("10")[1] =
          storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i] >= 10
            ? "9+"
            : storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i];
        break;
      case "employeeCalendarCount":
        workflowItemData.value.count.get("09")[1] =
          storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i] >= 10
            ? "9+"
            : storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i];
        break;
      default:
        break;
    }
  }

  await storeWorkflowItem.actionGetWorkflowCancelWaitCountAsync();
  for (let i in storeWorkflowItem.resultWorkflowItemWaitCountAsync.info) {
    switch (i) {
      case "leaveCount":
        workflowItemData.value.count.get("11")[1] =
          storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i] >= 10
            ? "9+"
            : storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i];
        break;
      case "workOvertimeCount":
        workflowItemData.value.count.get("12")[1] =
          storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i] >= 10
            ? "9+"
            : storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i];
        break;
      case "gooutCount":
        workflowItemData.value.count.get("13")[1] =
          storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i] >= 10
            ? "9+"
            : storeWorkflowItem.resultWorkflowItemWaitCountAsync.info[i];
        break;
      default:
        break;
    }
  }

  // 抓通知訊息
  await getMessage("work");

  // 抓公告訊息
  storeAnnouncement.getAnnouncementFrontParam.size = 10;
  await storeAnnouncement.actionGetAnnouncementFrontAsync();

  const isTopData = [];
  storeAnnouncement.resultAnnouncementFront.infos =
    storeAnnouncement.resultAnnouncementFront.infos.filter((item) => {
      if (item.isTop) {
        isTopData.push(item);
      } else {
        return item;
      }
    });

  news.value = [
    ...isTopData,
    ...storeAnnouncement.resultAnnouncementFront.infos,
  ];

  // 抓填寫原因的選項
  storeOption.getCompanyOptionParam.companyId = JSON.parse(
    localStorage.getItem("erpUserInfo")
  ).companyId;
  storeOption.getCompanyOptionParam.systemOptionId = 1;
  await storeOption.actionGetCompanyOptionAsync();
  abnormalData.value.abnormalSelect = storeOption.resultDataBox.infos;

  // 抓租借簽核(有權限才會抓資料)
  if (routeLimit_WorkflowRent && routeLimit_WorkflowRent.value?.isUpdate) {
    await getWorkflowRentData();
  }

  document.querySelector("body").classList.remove("loading");
});

//租借簽核
const getWorkflowRentData = async () => {
  await storeWorkflowRent.getWorkflowItemRent();
  storeWorkflowRent.data_get.infos.forEach((item) => {
    switch (item.workflowType) {
      case "14":
        workflowRentData.value.count.get("14")[1]++;
        workflowRentData.value.count.get("14")[2].push(item);
        break;
      case "15":
        workflowRentData.value.count.get("15")[1]++;
        workflowRentData.value.count.get("15")[2].push(item);
        break;
      case "16":
        workflowRentData.value.count.get("16")[1]++;
        workflowRentData.value.count.get("16")[2].push(item);
        break;
      case "17":
        workflowRentData.value.count.get("17")[1]++;
        workflowRentData.value.count.get("17")[2].push(item);
        break;
      case "18":
        workflowRentData.value.count.get("18")[1]++;
        workflowRentData.value.count.get("18")[2].push(item);
        break;
    }
  });
  storeWorkflowRent.param_get.WorkflowType = "";
};

//等候簽核
const getWorkflowData = async (workflowType) => {
  applyTab.value = workflowType;
  storeWorkflowItem.getWorkflowItemWaitParams.workflowType = workflowType;
  const isCancel =
    workflowType === "11" || workflowType === "12" || workflowType === "13";

  if (isCancel) {
    await storeWorkflowItem.getWorkflowCancelWaitAsync();
  } else {
    await storeWorkflowItem.getWorkflowItemWait();
  }

  workflowItemData.value.unchecked = [];
  if (storeWorkflowItem.resultErrorMessage !== "") {
    remindLightBoxSwitch.value = true;
    document.querySelector("body").classList.remove("loading");
    return;
  }

  storeWorkflowItem.resultWorkflowItemWait.infos.forEach((item) => {
    if (workflowItemData.value.unchecked.length < 9) {
      workflowItemData.value.unchecked.push({
        time: item.applyDate
          ? dateFactory.dateFormatWithZero(new Date(item.applyDate))
          : "",
        // 補卡類型-04(補卡)
        clockAmend: item.clockAmendType ? item.clockAmendType : "",
        // 補卡時間-04(補卡)
        clockTime: item.applyDate
          ? dateFactory.dateFormatWithZero(new Date(item.clockDate))
          : "",
        // 補卡時間-04(補卡)-申請說明
        clockRemark: item.clockAmendRemark ? item.clockAmendRemark : "",

        // 開始時間-05(加班)
        workOvertimeDate: item.workOvertimeDate
          ? dateFactory.dateFormatWithZero(new Date(item.workOvertimeDate))
          : "",
        workOvertimeTime: item.workOvertimeDate
          ? dateFactory.timeFormatWithZeroDeleteSec(
            new Date(item.workOvertimeDate)
          )
          : "",
        // 結束時間-05(加班)
        workOvertimeEndDate: item.workOvertimeEndDate
          ? dateFactory.dateFormatWithZero(
            new Date(item.workOvertimeEndDate)
          )
          : "",
        workOvertimeEndTime: item.workOvertimeEndDate
          ? dateFactory.timeFormatWithZeroDeleteSec(
            new Date(item.workOvertimeEndDate)
          )
          : "",

        // 補卡時間-07(請假)-申請類型
        leaveName: item.leaveName ? item.leaveName : "",

        // 開始時間-07(請假)
        leaveStartDate: item.leaveStartDate
          ? dateFactory.dateFormatWithZero(new Date(item.leaveStartDate))
          : "",
        leaveStartTime: item.leaveStartDate
          ? dateFactory.timeFormatWithZeroDeleteSec(
            new Date(item.leaveStartDate)
          )
          : "",
        // 結束時間-07(請假)
        leaveEndDate: item.leaveEndDate
          ? dateFactory.dateFormatWithZero(new Date(item.leaveEndDate))
          : "",
        leaveEndTime: item.leaveEndDate
          ? dateFactory.timeFormatWithZeroDeleteSec(
            new Date(item.leaveEndDate)
          )
          : "",

        // 開始時間-08(外出)
        gooutStartDate: item.gooutStartDate
          ? dateFactory.dateFormatWithZero(new Date(item.gooutStartDate))
          : "",
        gooutStartTime: item.gooutStartDate
          ? dateFactory.timeFormatWithZeroDeleteSec(
            new Date(item.gooutStartDate)
          )
          : "",
        // 結束時間-08(外出)
        gooutEndDate: item.gooutEndDate
          ? dateFactory.dateFormatWithZero(new Date(item.gooutEndDate))
          : "",
        gooutEndTime: item.gooutEndDate
          ? dateFactory.timeFormatWithZeroDeleteSec(
            new Date(item.gooutEndDate)
          )
          : "",

        // 開始時間-09(排休)
        restStartDate: item.startDate
          ? dateFactory.dateFormatWithZero(new Date(item.startDate))
          : "",
        restStartTime: item.startDate
          ? dateFactory.timeFormatWithZeroDeleteSec(
            new Date(item.startDate)
          )
          : "",
        // 結束時間-09(排休)
        restEndDate: item.endDate
          ? dateFactory.dateFormatWithZero(new Date(item.endDate))
          : "",
        restEndTime: item.endDate
          ? dateFactory.timeFormatWithZeroDeleteSec(new Date(item.endDate))
          : "",

        company: isCancel ? item.applyCompanyName : item.companyName,
        unit: isCancel ? item.applyDepartmentName : item.departmentName,
        name: isCancel ? item.applyEmployeeName : item.employeeName,
        type: isCancel ? item.oriWorkflowType : workflowType,
        companyId: isCancel ? item.applyCompanyId : item.companyId,
        cancelRemark: item.workflowCancelRemark,
        cancelApplyDate: item.applyDate
          ? dateFactory.dateFormatWithZero(new Date(item.applyDate))
          : "",
        cancelAppointDate: item.appointDate
          ? dateFactory.dateFormatWithZero(new Date(item.appointDate))
          : "",
        isCancel: isCancel,
      });
    }
  });
};

const closeLightBox = () => (lightBoxSwitch.value = false);

// 打卡功能
let lightBoxSwitch = ref(false);
let abnormal = ref(false);
let clockType = ref(false);
let clockTime = ref({});
let skip = false;

const coords = useGeolocation();
const otherPos = ref({
  lat: 0,
  lng: 0,
});

const currPos = computed(() => ({
  // lat: 24.363904305381684,
  // lng: 121.11565806449035,
  lat: coords.coords.value.latitude,
  lng: coords.coords.value.longitude,
}));

let dis = ref(0);
let overScope = true;

const haversineDistance = (pos1, pos2) => {
  // 三☆角☆函☆數
  const R = 3958.8;
  const rlat1 = pos1.lat * (Math.PI / 180);
  const rlat2 = pos2.lat * (Math.PI / 180);
  const difflat = rlat2 - rlat1;
  const difflon = (pos2.lng - pos1.lng) * (Math.PI / 180);
  const d =
    2 *
    R *
    Math.asin(
      Math.sqrt(
        Math.sin(difflat / 2) * Math.sin(difflat / 2) +
        Math.cos(rlat1) *
        Math.cos(rlat2) *
        Math.sin(difflon / 2) *
        Math.sin(difflon / 2)
      )
    );
  return d * 1.609344 * 1000;
};

const isGettingGPS = ref(false);
const isSending = ref(false);
const getGPS = (situation) => {
  if (lightBoxSwitch.value || isGettingGPS.value || isSending.value) return;
  isGettingGPS.value = true;
  let gd;
  const loader = new Loader({
    apiKey: "AIzaREDACTED",
    // apiKey: storeClock.resultGoogleKey.info,
  });

  const codeAddress = async (address, allowableMeter) => {
    await gd.geocode({ address: address }, function (results, status) {
      if (status == "OK") {
        otherPos.value.lat = results[0].geometry.location.lat();
        otherPos.value.lng = results[0].geometry.location.lng();
        dis.value = haversineDistance(currPos.value, otherPos.value);
        if (dis.value <= allowableMeter) {
          overScope = false;
        }
      }
    });
  };

  loader.load().then(async () => {
    gd = new google.maps.Geocoder();
    for (let i in erpUserInfo.clockAddresses) {
      await codeAddress(
        erpUserInfo.clockAddresses[i].address,
        erpUserInfo.clockAddresses[i].allowableMeter
      );
      // codeAddress("臺北市南港區經貿二路2號南港展覽館2館");
    }
    isGettingGPS.value = false;
    return send(situation);
  });
  // isGettingGPS.value = false;
};

const send = async (situation) => {
  if (isSending.value) return;
  isSending.value = true;
  document.querySelector("body").classList.add("loading");
  await storeAccount.actionGetEncrypt();
  if (situation === "clockIn") {
    clockType.value = true;
    if (
      JSON.parse(localStorage.getItem("erpUserInfo")).isClockAnywhere === true
    ) {
      storeClock.postClockInParam.clockGps = storeAccount.resultClockGps;
    } else {
      storeClock.postClockInParam.clockGps = overScope
        ? ""
        : storeAccount.resultClockGps;
    }

    storeClock.postClockInParam.lng = currPos.value.lng;
    storeClock.postClockInParam.lat = currPos.value.lat;
    await storeClock.actionPostClockInAsync();
    skip = storeClock.clockInfo.clockInErrorMessage;
    ipAddress.value = storeClock.clockInfo.info?.remoteIp;
  } else if (situation === "clockOut") {
    clockType.value = false;
    if (
      JSON.parse(localStorage.getItem("erpUserInfo")).isClockAnywhere === true
    ) {
      storeClock.postClockOutParam.clockGps = storeAccount.resultClockGps;
    } else {
      storeClock.postClockOutParam.clockGps = overScope
        ? ""
        : storeAccount.resultClockGps;
    }

    storeClock.postClockOutParam.lng = currPos.value.lng;
    storeClock.postClockOutParam.lat = currPos.value.lat;
    await storeClock.actionPostClockOutAsync();
    skip = storeClock.clockInfo.clockOutErrorMessage;
    ipAddress.value = storeClock.clockInfo.info?.remoteIp;
  }
  isSending.value = false;
  document.querySelector("body").classList.remove("loading");
  if (skip) {
    if (storeClock.clockInfo?.remark === "0707") {
      reason.value.showBtn = true;
      lightBoxSwitch.value = true;
      isGpsError.value = false;
      return await clockRender(situation);
    } else if (storeClock.clockInfo?.remark === "0703") {
      reason.value.showBtn = false;
      isGpsError.value = true;
    } else {
      reason.value.showBtn = false;
      isGpsError.value = false;
    }
    return (remindLightBoxSwitch.value = true);
  } else {
    reason.value.showBtn = false;
    isGpsError.value = false;
  }
  await clockRender(situation);
  // 下班也會顯示填寫原因
  // if (
  //   (storeClock.resultClock.info.isEarly &&
  //     !storeClock.resultClock.info.earlyRemark) ||
  //   storeClock.resultClock.info.isLate
  // ) {
  //   reason.value.showBtn = true;
  // }
  lightBoxSwitch.value = true;
};

const clockRender = async (situation) => {
  document.querySelector("body").classList.add("loading");
  await storeClock.actionGetClockAsync();
  if (!skip) {
    if (situation === "clockIn") {
      const shortName = storeClock.resultClock.info;
      abnormal.value = shortName?.isClockIn;
      clockTime.value = {
        year: shortName.clockInDate
          ? dayjs(shortName.clockInDate).year()
          : "",
        month: shortName.clockInDate
          ? storeAccount.addZero(dayjs(shortName.clockInDate).month() + 1)
          : "",
        date: shortName.clockInDate
          ? storeAccount.addZero(dayjs(shortName.clockInDate).date())
          : "",
        cnDate: shortName.clockInDate
          ? `星期${storeAccount.week[dayjs(shortName.clockInDate).day()]}`
          : "",
        hour: shortName.clockInDate
          ? storeAccount.addZero(dayjs(shortName.clockInDate).hour())
          : "",
        min: shortName.clockInDate
          ? storeAccount.addZero(dayjs(shortName.clockInDate).minute())
          : "",
      };
    }

    if (situation === "clockOut") {
      const shortName = storeClock.resultClock.info;
      abnormal.value = shortName?.isClockOut;
      clockTime.value = {
        year: shortName.clockOutDate
          ? dayjs(shortName.clockOutDate).year()
          : "",
        month: shortName.clockOutDate
          ? storeAccount.addZero(dayjs(shortName.clockOutDate).month() + 1)
          : "",
        date: shortName.clockOutDate
          ? storeAccount.addZero(dayjs(shortName.clockOutDate).date())
          : "",
        cnDate: shortName.clockOutDate
          ? `星期${storeAccount.week[dayjs(shortName.clockOutDate).day()]}`
          : "",
        hour: shortName.clockOutDate
          ? storeAccount.addZero(dayjs(shortName.clockOutDate).hour())
          : "",
        min: shortName.clockOutDate
          ? storeAccount.addZero(dayjs(shortName.clockOutDate).minute())
          : "",
      };
    }
  } else {
    abnormal.value = false;
  }
  if (storeClock.clockInfo.clockInTime[0] === "Invalid Date")
    storeClock.clockInfo.clockInTime = ["--", "--"];
  if (storeClock.clockInfo.clockOutTime[0] === "Invalid Date")
    storeClock.clockInfo.clockOutTime = ["--", "--"];
  if (storeClock.resultClock.info) {
    clockMessage.value.clockIn = storeClock.resultClock.info.clockInDate
      ? dateFactory.timeFormatWithZeroDeleteSec(
        new Date(storeClock.resultClock.info.clockInDate)
      )
      : storeClock.resultClock.info.clockInMessage;
    clockMessage.value.clockOut = storeClock.resultClock.info.clockOutDate
      ? dateFactory.timeFormatWithZeroDeleteSec(
        new Date(storeClock.resultClock.info.clockOutDate)
      )
      : storeClock.resultClock.info.clockOutMessage;
    clockMessage.value.clockInError =
      storeClock.resultClock.info.clockInMessage === "異常" ? true : false;
    clockMessage.value.clockOutError =
      storeClock.resultClock.info.clockOutMessage === "異常" ? true : false;
  } else {
    clockMessage.value.clockIn = "未打卡";
    clockMessage.value.clockOut = "未打卡";
  }
  document.querySelector("body").classList.remove("loading");
};

const sendReason = async () => {
  document.querySelector("body").classList.add("loading");
  await storeClock.actionGetClockAsync();
  storeClock.putClockRemarkParam.clockId =
    storeClock.resultClock.info.clockId;
  if (storeClock.resultClock.info.isEarly && clockType.value) {
    storeClock.putClockRemarkParam.clockType = "IN";
  } else if (storeClock.resultClock.info.isLate && !clockType.value) {
    storeClock.putClockRemarkParam.clockType = "OUT";
  }
  lightBoxSwitch.value = false;
  await storeClock.actionPutClockRemarkAsync();
  if (storeClock.resultErrorMessage !== "") {
    remindLightBoxSwitch.value = true;
  } else {
    reason.value.showBtn = false;
  }
  await clockRender();
  document.querySelector("body").classList.remove("loading");
};

const abnormalData = ref({
  isFormatEarlyLateAlert: JSON.parse(localStorage.getItem("erpUserInfo"))
    .isFormatEarlyLateAlert,
  abnormalValue: "another",
  abnormalSelect: [],
  abnormalSelectEvent: () => {
    storeClock.putClockRemarkParam.remark =
      abnormalData.value.abnormalValue === "another"
        ? ""
        : abnormalData.value.abnormalValue;
  },
});

const forWork = ref({
  res: "",
  clockAmendLightBoxSwitch: false,
  text: "",
  event: async (situation) => {
    storeClock.postClockAmendParam = {
      clockAmendType: situation,
      clockDate: new Date().toLocaleDateString(),
      clockAmendRemark: `因公${situation === "IN" ? "遲到" : "早退"}`,
      employeeId: null,
      clockAmendTime: null,
      isBusiness: true,
    };
    forWork.value.res = await storeClock.actionPostClockAmendAsync();
    lightBoxSwitch.value = false;

    if (!forWork.value.res.data.status) {
      forWork.value.text =
        forWork.value.res.data.errorMessage === ""
          ? "系統錯誤"
          : forWork.value.res.data.errorMessage;
      forWork.value.clockAmendLightBoxSwitch = true;
    } else {
      forWork.value.text = `因公${situation === "IN" ? "遲到" : "早退"
        }申請成功`;
    }
    forWork.value.clockAmendLightBoxSwitch = true;
  },
});

// 跳轉到租借簽核頁面
const linkToWorkflowRent = (typeId = "") => {
  storeWorkflowRent.param_get.WorkflowType = typeId;
  router.push({ name: "WorkflowItem_Rent" });
};

const focusWorkflowRentData = computed(() => {
  return workflowRentData.value.count.get(applyTab2.value)[2];
});

// 通知訊息tag切換
const getMessage = async (messageType) => {
  messageTag.value = messageType;
  message.value = [];

  switch (messageTag.value) {
    case "work":
      await Promise.all([
        storeWorkflowItem.actionGetApplyRecordListAsync(),
        getWorkflowData("04"),
      ]);

      // 抓簽核流程資料
      // 灌資料的動作獨立出來，看起來比較精簡
      const pushData = (item, workflowItem) => {
        message.value.push({
          workflowItemId: item.workflowItemId,
          remark: item.remark,
          applyCreateDate: item.applyCreateDate
            ? dateFactory.dateFormatWithZero(new Date(item.applyCreateDate))
            : "-",
          applyStartDate: item.applyStartDate
            ? item.workflowType == "04"
              ? `${dateFactory.dateFormatWithZero(
                new Date(item.applyStartDate)
              )}`
              : `${dateFactory.dateFormatWithZero(
                new Date(item.applyStartDate)
              )} ${dateFactory.timeFormatWithZeroDeleteSec(
                new Date(item.applyStartDate)
              )}`
            : "-",
          applyEndDate: item.applyEndDate
            ? item.workflowType == "04"
              ? `${dateFactory.dateFormatWithZero(
                new Date(item.applyEndDate)
              )}`
              : `${dateFactory.dateFormatWithZero(
                new Date(item.applyEndDate)
              )} ${dateFactory.timeFormatWithZeroDeleteSec(
                new Date(item.applyEndDate)
              )}`
            : "-",
          workflowType: item.workflowType,
          workflowTypeName: item.workflowTypeName,
          confirmDate: workflowItem?.confirmDate
            ? dateFactory.dateFormatWithZero(
              new Date(workflowItem.confirmDate)
            )
            : "-",
          confirmTime: workflowItem?.confirmDate
            ? dateFactory.timeFormatWithZeroDeleteSec(
              new Date(workflowItem.confirmDate)
            )
            : "",
          flowRoldName: workflowItem?.flowRoldName,
          totalHours: item.workflowType === "08" ? "" : item.totalHours,
          rejectRemark: workflowItem?.rejectRemark,
          schedule:
            workflowItem?.isApprove === true
              ? 0
              : workflowItem?.isApprove === false
                ? 2
                : 1,
        });
        if (item.workflowType == "04") {
          message.value[
            message.value.length - 1
          ].workflowTypeNameInfoRemark = `${item.remark}`;
          message.value[message.value.length - 1].workflowTypeNameInfo = `${item.applyStartDate
            ? dateFactory.dateFormatWithZero(
              new Date(item.applyStartDate)
            )
            : ""
            }`;
        }
        if (item.workflowType == "07" || item.workflowType == "11") {
          message.value[
            message.value.length - 1
          ].workflowTypeNameInfoRemark = `${item.remark}`;
          message.value[message.value.length - 1].workflowTypeNameInfo = `${item.applyStartDate
            ? dateFactory.dateFormatWithZero(
              new Date(item.applyStartDate)
            )
            : ""
            }~${item.applyStartDate
              ? dateFactory.dateFormatWithZero(new Date(item.applyEndDate))
              : ""
            }`;
        }
        if (
          item.workflowType == "05" ||
          item.workflowType == "08" ||
          item.workflowType == "09" ||
          item.workflowType == "12" ||
          item.workflowType == "13"
        ) {
          message.value[message.value.length - 1].workflowTypeNameInfo = `${item.applyStartDate
            ? dateFactory.dateFormatWithZero(
              new Date(item.applyStartDate)
            )
            : ""
            }`;
        }
      };
      storeWorkflowItem.resultApplyRecordList.infos
        .sort(
          (a, b) =>
            new Date(a.applyCreateDate) - new Date(b.applyCreateDate)
        )
        .reverse();
      storeWorkflowItem.resultApplyRecordList.infos.sort((a, b) => {
        // 抓workflowConfirms裡面的資料去做排序，先排序完再做篩選會比較簡單
        const findLastDate = (item) => {
          const res = item.workflowConfirms.filter(
            (filterItem) => filterItem.confirmDate
          );
          if (res?.length > 0)
            return new Date(res.reverse()[0].confirmDate).getTime();
        };
        // return findLastDate(a) + findLastDate(b);
        return findLastDate(b) - findLastDate(a);
      });

      storeWorkflowItem.resultApplyRecordList.infos.forEach((item) => {
        if (item.workflowType !== "10") {
          // 帳號簽核的資料不需要
          item.workflowConfirms.forEach((workflowItem, index) => {
            if (workflowItem.isNext) {
              // 後端給的判斷，選出最後一筆
              if (item.isApprove === false) {
                // 駁回的資料比較特別，需要額外去抓
                const rejectData = item.workflowConfirms.find(
                  (item) => item.isApprove === false
                );
                pushData(item, rejectData);
              } else {
                // 簽核中或是完成簽核，直接灌原本篩出來的資料就好
                pushData(item, workflowItem);
              }
            }
          });
        }
      });
      break;
    case "rent":
      await storeWorkflowItem.actionGetRentApplyRecordListAsync();

      // 迭代 灌租借資料用
      const pushRentData = (item) => {
        // 自訂標籤名稱
        // const workflowType = computed(() => {
        //   switch (item.workflowType) {
        //     case "14":
        //       return "租借/借車";
        //     case "15":
        //       return "租借/還車";
        //     case "16":
        //       return "租借/會議室";
        //     case "17":
        //       return "註銷/借車";
        //     case "18":
        //       return "註銷/會議室";
        //     default:
        //       return item.workflowTypeName;
        //   }
        // });
        const customTypeName = (item) => {
          switch (item.workflowType) {
            case "14":
              return "租借/借車";
            case "15":
              return "租借/還車";
            case "16":
              return "租借/會議室";
            case "17":
              return "註銷/借車";
            case "18":
              return "註銷/會議室";
            default:
              return item.workflowTypeName;
          }
        };

        // 找出訊息的最後更新時間
        const findLastUpdated = (msg) => {
          const res = msg.rentWorkflowItemDetails.filter(
            (wf) => wf.workflowDate
          );
          // 回傳最後簽核時間
          if (res?.length > 0) {
            return res.reverse()[0].workflowDate;
          } else {
            // 還沒簽核就回傳申請時間
            return msg.applyDate;
          }
        };

        // 灌資料(租借)
        message.value.push({
          confirmDate:
            item.rentWorkflowItemDetails.find(
              (wf) => wf.isCurrentRole === true
            ).workflowDate === null
              ? "-"
              : dayjs(
                item.rentWorkflowItemDetails.find(
                  (wf) => wf.isCurrentRole === true
                ).workflowDate
              ).format("YYYY/MM/DD HH:mm"),
          flowRoldName: item.rentWorkflowItemDetails.find(
            (wf) => wf.isCurrentRole === true
          ).flowRoleName,
          workflowType: item.workflowType,
          workflowTypeName: customTypeName(item),
          workflowTypeNameInfo: `${dayjs(item.rentStartTime).format(
            "YYYY/MM/DD"
          )}~${dayjs(item.rentEndTime).format("YYYY/MM/DD")}`,
          applyStatusName: item.applyStatusName,
          applyDate: item.applyDate,
          dropOffTime: item?.dropOffTime
            ? dayjs(item.dropOffTime).format("YYYY/MM/DD")
            : null,
          lastUpdated: findLastUpdated(item),
        });
      };
      storeWorkflowItem.resultRentApplyRecordList.infos.forEach((item) => {
        pushRentData(item);
      });
      // 排序(照最後更新時間)
      message.value.sort(
        (a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated)
      );
      break;
  }
};

// 借車通知 ------------------------------
const myEmployeeId = computed(
  () => JSON.parse(localStorage.getItem("erpUserInfo"))?.employeeId
);
const init_carRent = ref({
  lightBoxSwitch: false,
  lightBox_remindToDropOffCar: false,
  lightBox_rentDelete: false,
  message: "",
  gooutId: null, // 取消外出單借車用id
  rentCarId: null, // 轉換駕駛用id
  rentCarApplyId: null, // 還車用id
  dropOffCarApplyId: null, // 取消還車用id
  currentType: "", // "changeDriver", "returnCar", "remind", "cancelRentCar"
  remindToDropOffCarItem: {},
  //延長借車相關
  lightBox_extendCar: false,
  extendCar_ShowErrorMessage: false,
  extendCar_data: {},
  extendCar_extendTime: "",
  lightBox_viewCar: false,     // 車況視窗
  lightBox_addFellowPassenger: false,     // 新增同車人視窗
  viewCar_item: {},            // 車況資料
});
const carRentMessage = ref("");
const { cloned: carRent, sync: intCarRent } = useCloned(init_carRent.value);
// 轉換駕駛/還車按鈕
const carDialog = (type, id) => {
  carRent.value.currentType = type;
  carRentMessage.value = "";

  switch (type) {
    case "changeDriver":
      carRent.value.rentCarId = id;
      carRentMessage.value = "確認是否成為駕駛";
      break;
    case "returnCar":
      carRent.value.rentCarApplyId = id;
      carRentMessage.value = "確認是否還車";
      break;
    case "cancelRentCar":
      carRent.value.rentCarApplyId = id;
      carRentMessage.value = "是否取消借車";
      break;
    case "rentDelete":
      carRent.value.rentCarApplyId = id;
      carRentMessage.value = "是否註銷借車";
      break;
    case "dropCancel":
      carRent.value.dropOffCarApplyId = id;
      carRentMessage.value = "是否取消還車";
      break;
    case "goOutCancelRentCar":
      carRent.value.gooutId = id;
      carRentMessage.value = "是否取消借車";
      break;
  }

  // 註銷借車要開啟的彈窗不一樣
  if (type === "rentDelete") {
    carRent.value.lightBox_rentDelete = true;
  } else {
    carRent.value.lightBoxSwitch = true;
  }
};
// 轉換駕駛，彈窗的確認按鈕
const carEvent = async () => {
  document.querySelector("body").classList.add("loading");

  switch (carRent.value.currentType) {
    case "changeDriver":
      storeCarRent.changeDriverParam.rentCarId = carRent.value.rentCarId;
      await storeCarRent.putChangeDriver();
      await storeCarRent.getRentCarStatus();
      carRent.value.lightBoxSwitch = false;
      break;
    case "returnCar":
      if (carRent.value.lightBoxSwitch) {
        carRent.value.lightBoxSwitch = false;
      }
      if (carRent.value.lightBox_remindToDropOffCar) {
        carRent.value.lightBox_remindToDropOffCar = false;
        carRent.value.rentCarApplyId = carRent.value.remindToDropOffCarItem.rentCarApplyId;
      }
      router.push({
        name: "CarRentDrop",
        params: { id: carRent.value.rentCarApplyId },
      });
      break;
    case "cancelRentCar":
      await storeCarRent.cancelCarRent(carRent.value.rentCarApplyId);
      await storeCarRent.getRentCarStatus();
      carRent.value.lightBoxSwitch = false;
      break;
    case "rentDelete":
      carRent.value.lightBox_remindToDropOffCar = true;
      break;
    case "dropCancel":
      await storeCarRent.cancelCarDrop(carRent.value.dropOffCarApplyId);
      await storeCarRent.getRentCarStatus();
      carRent.value.lightBoxSwitch = false;
      break;
    case "goOutCancelRentCar":
      storeGoOut.postGooutCancelRentCarDataBox.gooutId = carRent.value.gooutId;
      await storeGoOut.actionPostGooutCancelRentCarAsync();
      await storeCarRent.getRentCarStatus();
      carRent.value.lightBoxSwitch = false;
      break;
  }
  intCarRent();

  document.querySelector("body").classList.remove("loading");
};

// 借車狀態的按鈕顯示邏輯
const carStatusBtn = (type, item) => {
  // 借車審核尚未通過
  if (!item.isRentCarSuccess) {
    switch (type) {
      case "取消借車單申請，外出單保留":
        return item.gooutId !== null; //有外出單
      case "取消借車":
        return item.gooutId === null; //無外出單
    }
  }

  // 借車審核通過
  if (item.isRentCarSuccess) {
    switch (type) {
      case "還車申請":
        return myEmployeeId.value === item.employeeId && //是開車本人
          item.isStartRentCar && //已借車成功
          (!item.isDropOffCar || item.rentCarStatus === '還車駁回') && //未進行還車或還車駁回
          !item.isCancelRentCar // 未進行註銷
      case "成為駕駛":
        return myEmployeeId.value !== item.employeeId && //不是開車本人
          item.isStartRentCar && //已借車成功
          !item.isDropOffCar; //未進行還車
      case "取消還車":
        return myEmployeeId.value === item.employeeId && //是開車本人
          item.isStartRentCar && //已借車成功
          item.isDropOffCar && //已進行還車
          item.rentCarStatus !== '還車駁回' && //不能是還車駁回
          item.rentCarStatus !== '還車成功'; //不能是已完成還車
      case "註銷借車":
        return !item.isDropOffCar && //未進行還車
          item?.driverHistory?.length === 0 && //未有轉換駕駛紀錄
          (item.cancelRentCarApplyId === null || (item.cancelRentCarApplyId && !item.isCancelRentCar)); //未申請註銷借車 或 註銷被駁回
      case "註銷檢視":
        return (item.cancelRentCarApplyId && item.isCancelRentCar); //正在註銷中
      case "延長借車":
        return myEmployeeId.value === item.employeeId && //是開車本人
          item.isStartRentCar && //已借車成功
          (!item.isDropOffCar || item.rentCarStatus === '還車駁回') && //未進行還車或還車駁回
          (!item.isExtendRentCar || item.isExtendRentCarApprove === false) && //未進行過延長借車或延長未審過
          !item.isCancelRentCar //不是註銷中狀態
      case "取消延長借車":
        return myEmployeeId.value === item.employeeId && //是開車本人
          item.isStartRentCar && //已借車成功
          (!item.isDropOffCar || item.rentCarStatus === '還車駁回') && //未進行還車或還車駁回
          item.isExtendRentCar && //已進行過延長借車
          item.isExtendRentCarApprove === null; //未進行過延長審核
      case "查看車況":
        return (
          item.isRentCarSuccess &&            // 已核准成功
          !item.isCancelRentCar &&            // 非註銷中
          !item.isDropOffCar &&               // 未還車（理論上開始前一定未還）
          isBeforeTime(item.rentStartTime)   // 在租期開始前
        );
      case "新增同車人員":
        return (
          item.isRentCarSuccess &&
          !item.isCancelRentCar &&
          !item.isDropOffCar &&
          isBeforeTime(item.rentEndTime)); // 在租期結束前
    }
  }
}

// 現在時間是否早於帶入時間
const isBeforeTime = (startTime) => {
  // 優先用系統時間來源（你已經每秒在更新），避免不同裝置時區差異
  const now = storeAccount?.resultCurrentTime ? dayjs(storeAccount.resultCurrentTime) : dayjs();
  return now.isBefore(dayjs(startTime));
};

// 延長時間(面板上的增減)
const extendTime = (option) => {
  if (option === "reset") {
    carRent.value.extendCar_extendTime = carRent.value.extendCar_data.rentEndTime;
  } else if (typeof option === 'number') {
    carRent.value.extendCar_extendTime = dayjs(carRent.value.extendCar_extendTime).add(option, "hour").format("YYYY-MM-DDTHH:mm:ss");
  } else return;
};
// post延長時間
const postRentCarApplyExtend = async (data = storeCarRent.param_post_rentCarApplyExtend) => {

  if (dayjs(carRent.value.extendCar_data.rentEndTime).isSame(carRent.value.extendCar_extendTime)) {
    carRent.value.extendCar_ShowErrorMessage = true;
    return;
  } else {
    carRent.value.extendCar_ShowErrorMessage = false;
  }

  document.querySelector("body").classList.add("loading");
  data.rentCarApplyId = carRent.value.extendCar_data.rentCarApplyId;
  data.extendRentEndTime = carRent.value.extendCar_extendTime;
  await storeCarRent.postRentCarApplyExtend();
  await storeCarRent.getRentCarStatus();
  carRent.value.lightBox_extendCar = false;
  intCarRent();
  document.querySelector("body").classList.remove("loading");
}
// 取消延長時間
const delRentCarApplyExtend = async (id) => {
  document.querySelector("body").classList.add("loading");
  await storeCarRent.delRentCarApplyExtend(id);
  await storeCarRent.getRentCarStatus();
  document.querySelector("body").classList.remove("loading");
}

// vee-validate (註銷借車)
const {
  value: vee_value,
  errorMessage: errorMessage_rentDelete,
  validate,
  resetField,
} = useField("vee_test", Yup.string().required("此為必填欄位"));

// 點擊確認註銷借車
const deleteConfirm = async () => {
  try {
    document.querySelector("body").classList.add("loading");

    let res;
    await validate();
    if (errorMessage_rentDelete.value) {
      document.querySelector("body").classList.remove("loading");
      return;
    }

    storeCarRent.param_deleteRent.rentCarApplyId = carRent.value.rentCarApplyId;
    storeCarRent.param_deleteRent.cancelRemark = vee_value.value;

    res = await storeCarRent.deleteCarRent();

    if (!res.data.status) {
      message_error.value = res.data.errorMessage;

      carRent.value.lightBox_rentDelete = false;
      showErrorLightBox.value = true;
      document.querySelector("body").classList.remove("loading");
      return;
    }

    await storeCarRent.getRentCarStatus();

    document.querySelector("body").classList.remove("loading");
    carRent.value.lightBox_rentDelete = false;
    resetField();
  } catch (error) {

  }
};
const deleteClose = () => {
  carRent.value.lightBox_rentDelete = false;
  intCarRent();
  resetField();
}

// 儲存單筆借車狀況資料
const rentCarStatus = ref({});
// 儲存單筆借車資料
const rentCarData = ref({});

// 是否可送出：文字或圖檔至少有一個
const canSubmitCarAbnormal = computed(() => {
  return !!data_postCarAbn.value.carAbnormal?.trim() ||
    imageFiles.value.some((item) => item.fileString);
});

// 開啟成功提醒視窗
const openSuccessLightBox = ({ message = "送出成功", onClose = null }) => {
  successLightBox.value.show = true;
  successLightBox.value.message = message;
  successLightBox.value.onClose = onClose;
};

// 關閉成功提醒視窗
const closeSuccessLightBox = () => {
  successLightBox.value.show = false;

  if (typeof successLightBox.value.onClose === "function") {
    successLightBox.value.onClose();
  }

  successLightBox.value.message = "";
  successLightBox.value.onClose = null;
};

// 開啟查看車況視窗
const openViewCarStatus = async (item) => {
  try {
    const res = await storeCarRent.getLastDropOffCarApply(item.carId);
    if (res.data.status) {
      rentCarStatus.value = res.data.info;
    } else {
      message_error.value = res.data.errorMessage;
      showErrorLightBox.value = true;
      return;
    }
  } catch (error) {
    console.error(error);
    return
  }
  storeCarRent.param_postCarAbnormal.rentCarApplyId = item.rentCarApplyId;
  carRent.value.lightBox_viewCar = true;
};
// 關閉查看車況視窗
const closeViewCarStatus = () => {
  rentCarStatus.value = {};
  storeCarRent.intParamPostCarAbnormal();
  intImageFiles();
  carRent.value.lightBox_viewCar = false;
}
// 送出填寫異常
const handlePostCarAbnormal = async () => {
  try {

    if (!canSubmitCarAbnormal.value) return;

    // 附檔資料轉換
    storeCarRent.param_postCarAbnormal.carAbnormalFile = imageFiles.value.filter(item => item.fileString).map(item => {
      const oriFileName = item.fileName;
      const fileExtension = oriFileName.slice(oriFileName.lastIndexOf(".")); // 副檔名
      return {
        baseString: item.fileString,
        fileExtension,
        oriFileName,
      };
    })

    const res = await storeCarRent.postCarAbnormal();

    if (res.data.status) {

      openSuccessLightBox({
        message: "回報成功",
        onClose: closeViewCarStatus,
      });
    } else {
      message_error.value = res.data.errorMessage;
      showErrorLightBox.value = true;
      return;
    }

  } catch (error) {
    console.error(error);
  }
}

const { errors, values, setFieldValue, resetForm } = useForm({
  initialValues: {
    passenger: [""],
  },
});

// 儲存單筆資料中的同車人員
const existingFellowPassengerIds = computed(() => {
  return (rentCarData.value.fellowPassengers || []).map((item) => item.employeeId);
});

// 同車人員列表
const dropdownFellowPassengers = computed(() => {
  // 篩選掉自己與資料中已經有的人員
  return storeDropdowns.resultDropdownFellowPassengers.filter((item) => {
    const isSelf = item.value === erpUserInfo.employeeId;
    const isExistingFellowPassenger = existingFellowPassengerIds.value.includes(item.value);

    return !isSelf && !isExistingFellowPassenger;
  });
});

// 依照目前列數，過濾可選名單
const getPassengerOptions = (currentIndex) => {
  const selectedValues = values.passenger.filter(
    (item, index) => index !== currentIndex && item !== "" && item !== null && item !== undefined
  );

  return dropdownFellowPassengers.value.filter((person) => {
    const isCurrentSelected = person.value === values.passenger[currentIndex];
    const isSelectedByOthers = selectedValues.includes(person.value);

    return isCurrentSelected || !isSelectedByOthers;
  });
};

// 開啟新增同車人員視窗
const openAddFellowPassenger = async (item) => {
  // 取得同車人員選單
  await storeDropdowns.actionGetDropdownFellowPassengersAsync({
    searchDateStart: item.rentStartTime,
    searchDateEnd: item.rentEndTime,
  });

  rentCarData.value = item;

  // 如果過濾到最後沒有可選人員跳出訊息視窗
  if (!dropdownFellowPassengers.value.length) {
    message_error.value = "目前沒有可新增的同車人員";
    showErrorLightBox.value = true;
    return;
  }

  resetForm({
    values: {
      passenger: [""],
    },
  });

  storeCarRent.param_postFellowPassenger.rentCarApplyId = item.rentCarApplyId;
  carRent.value.lightBox_addFellowPassenger = true;
}

// 關閉同車人員視窗
const closeAddFellowPassenger = () => {
  rentCarData.value = {};

  resetForm({
    values: {
      passenger: [""],
    },
  });
  storeCarRent.intParamPostFellowPassenger();
  carRent.value.lightBox_addFellowPassenger = false;
}

// 送出新增同車人員
const handlePostFellowPassenger = async () => {
  storeCarRent.param_postFellowPassenger.employeeIds = [...values.passenger]
  try {
    const res = await storeCarRent.postFellowPassengerAsync();
    if (res.data.status) {
      await storeCarRent.getRentCarStatus();
      openSuccessLightBox({
        message: "新增成功",
        onClose: closeAddFellowPassenger,
      });
    } else {
      message_error.value = res.data.errorMessage;
      showErrorLightBox.value = true;
      return;
    }
  } catch (error) {
    console.error(error);
  }
}

</script>

<style lang="scss" scoped>
.rentCarStatus {

  .light_main {

    .light_box_title {
      margin: 0;
    }

    .light_remind_text {
      padding: 0;

      .carStatusBox {
        display: flex;
        flex-direction: column;
        gap: 16px;

        .row_type {
          display: flex;
          flex-direction: column;
          gap: 4px;

          .carAppearance {
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 8px;

            .useImg {

              .showImg {
                max-width: 490px;
                max-height: 320px;
                object-fit: cover;
                margin: 0;
              }
            }
          }
        }
      }

      .select_box {
        width: 100%;
      }

      .select_box+.select_box {
        margin-top: 8px;
      }

      .select_box+.addPassenger {
        margin-top: 8px;
      }

      .addPassenger {
        width: auto;
        min-width: unset;
        height: auto;
        padding: 0;
        background-color: transparent;
        font-size: 16px;
      }
    }
  }
}

.row_subTitle {
  font-size: 14px;
  overflow-wrap: break-word;
}

@media screen and (max-width: 1023px) {
  select {
    height: 52px;
    border-radius: 8px;
  }
}
</style>
