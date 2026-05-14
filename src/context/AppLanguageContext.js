import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  FALLBACK_LANGUAGE_OPTIONS,
  fetchLanguageOptions,
  fetchLocalizedStrings,
} from '../config/languageApi';
import {
  buildLocalizedStringMap,
  interpolateTemplate,
} from '../utils/localizedStrings';
import { LOCALIZED_STRING_STORAGE_KEY } from '../constants/localization';

const LANGUAGE_STORAGE_KEY = 'APP_LANGUAGE_CODE';
const LANGUAGE_ID_STORAGE_KEY = 'APP_LANGUAGE_ID';
const DEFAULT_LANGUAGE_CODE = 'en';
const DEFAULT_LANGUAGE_ID = 1;
const EMPTY_LOCALIZED_STRING_MAP = {};
const API_TRANSLATION_KEY_MAP = {
  'common.search': [5, 1],
  'common.alert': [2, 3],
  'common.okay': [2, 11],
  'auth.sessionExpiredTitle': [2, 19],
  'auth.sessionExpiredMessage': [2, 20],
  'common.continue': [1, 6],
  'common.update': [10, 19],
  'phoneAuth.title': [1, 1],
  'phoneAuth.subtitle': [1, 2],
  'phoneAuth.placeholder': [1, 3],
  'phoneAuth.invalidPhone': [1, 4],
  'phoneAuth.enterPhone': [1, 5],
  'otp.verifyTitle': [2, 1],
  'otp.enterCode': [2, 2],
  'otp.enterSixDigit': [2, 4],
  'otp.resendWait': [2, 5],
  'otp.didntReceive': [2, 7],
  'otp.resend': [2, 8],
  'otp.incorrectTitle': [2, 9],
  'otp.incorrectSubtitle': [2, 12],
  'otp.notGeneratedTitle': [2, 13],
  'otp.resendAfterError': [2, 14],
  'otp.phoneMissing': [2, 15],
  'otp.error.default': [2, 16],
  'otp.timerSeconds': [2, 17],
  'otp.resendWaitWithTimer': [2, 18],
  'dashboard.home': [4, 1],
  'dashboard.donate': [4, 2],
  'dashboard.live': [4, 3],
  'dashboard.stories': [4, 4],
  'dashboard.gallery': [4, 5],
  'dashboard.topStories': [4, 6],
  'dashboard.notifications': [4, 12],
  'dashboard.needsDonate': [4, 16],
  'dashboard.careerJob': [4, 17],
  'dashboard.tutorial': [4, 18],
  'dashboard.calendar': [4, 19],
  'dashboard.bhajan': [4, 20],
  'dashboard.hinduCalendar': [4, 21],
  'stories.education': [5, 4],
  'livePrograms.title': [7, 1],
  'donate.categoryMedical': [6, 1],
  'donate.categoryFood': [6, 2],
  'donate.categoryMarriage': [6, 3],
  'donate.noResults': [6, 4],
  'memberRegistration.title': [9, 1],
  'memberRegistration.memberName': [9, 2],
  'memberRegistration.firstNamePlaceholder': [9, 3],
  'memberRegistration.surnamePlaceholder': [9, 4],
  'memberRegistration.gender': [9, 5],
  'memberRegistration.genderMale': [9, 6],
  'memberRegistration.genderFemale': [9, 7],
  'memberRegistration.genderOther': [9, 8],
  'memberRegistration.pangada': [9, 9],
  'memberRegistration.selectPangada': [9, 10],
  'memberRegistration.address': [9, 11],
  'memberRegistration.enterAddress': [9, 12],
  'memberRegistration.location': [9, 13],
  'memberRegistration.selectState': [9, 14],
  'memberRegistration.selectDistrict': [9, 15],
  'memberRegistration.selectTaluk': [9, 16],
  'memberRegistration.selectCityVillage': [9, 17],
  'memberRegistration.register': [9, 18],
  'memberRegistration.surname': [9, 19],
  'memberRegistration.selectSangha': [9, 20],
  'memberRegistration.professionBusiness': [9, 21],
  'memberRegistration.selectProfessionType': [9, 22],
  'memberRegistration.selectOption': [9, 23],
  'memberRegistration.selectProfessionTypeFirst': [9, 24],
  'memberRegistration.enterProfession': [9, 25],
  'memberRegistration.loadingLocations': [9, 26],
  'memberRegistration.noLocationsAvailable': [9, 27],
  'memberRegistration.selectStateFirst': [9, 28],
  'memberRegistration.noDistrictAvailable': [9, 29],
  'memberRegistration.selectDistrictFirst': [9, 30],
  'memberRegistration.noTalukAvailable': [9, 31],
  'memberRegistration.selectTalukFirst': [9, 32],
  'memberRegistration.noCityVillageAvailable': [9, 33],
  'memberRegistration.requiredFields': [9, 34],
  'memberRegistration.invalidNameFields': [9, 35],
  'memberRegistration.enterProfessionDetails': [9, 36],
  'memberRegistration.phoneMissing': [9, 37],
  'memberRegistration.saveError': [9, 38],
  'memberRegistration.professionBusinessValue': [9, 39],
  'memberRegistration.professionJobValue': [9, 40],
  'memberRegistration.professionRetail': [9, 41],
  'memberRegistration.professionWholesale': [9, 42],
  'memberRegistration.professionManufacturing': [9, 43],
  'memberRegistration.professionServices': [9, 44],
  'memberRegistration.professionGovernment': [9, 45],
  'memberRegistration.professionPrivate': [9, 46],
  'memberRegistration.professionSkilledWorker': [9, 47],
  'memberRegistration.selectCityVillageFirst': [9, 48],
  'memberRegistration.noSanghaAvailable': [9, 49],
  'profile.title': [10, 1],
  'profile.edit': [10, 2],
  'profile.settings': [10, 3],
  'profile.language': [10, 4],
  'profile.legal': [10, 5],
  'profile.terms': [10, 6],
  'profile.privacy': [10, 7],
  'profile.contacts': [10, 8],
  'profile.mobileNo': [20, 1],
  'profile.relatedSanghaLabel': [20, 2],
  'profile.gender': [11, 4],
  'profile.pangada': [9, 9],
  'profile.address': [9, 11],
  'profile.location': [9, 13],
  'profile.relatedSangha': [9, 20],
  'profile.professionBusiness': [11, 5],
  'profile.updatePhoto': [10, 9],
  'profile.choosePhotoHint': [10, 10],
  'profile.openCamera': [10, 11],
  'profile.openGallery': [10, 12],
  'profile.removePhoto': [10, 13],
  'profile.tapOutsideToClose': [10, 14],
  'profile.noMemberProfile': [10, 15],
  'profile.updatePhotoError': [10, 16],
  'profile.logoutConfirmMessage': [10, 17],
  'profile.languageModalTitle': [10, 18],
  'editProfile.title': [11, 1],
  'editProfile.fullName': [11, 2],
  'editProfile.fullNamePlaceholder': [11, 3],
  'editProfile.gender': [11, 4],
  'editProfile.profession': [11, 5],
  'editProfile.selectProfession': [11, 6],
  'editProfile.selectProfessionFirst': [11, 7],
  'editProfile.selectBusinessType': [11, 8],
  'editProfile.selectJobType': [11, 9],
  'editProfile.noMemberProfile': [11, 10],
  'editProfile.enterFullName': [11, 11],
  'editProfile.invalidFullName': [11, 12],
  'editProfile.enterProfessionDetails': [11, 13],
  'editProfile.updateError': [11, 14],
  'editProfile.cancel': [11, 15],
  'bhajan.title': [12, 1],
  'bhajan.all': [12, 2],
  'bhajan.liked': [12, 3],
  'bhajan.govinda': [12, 4],
  'bhajan.krishna': [12, 5],
  'bhajan.ram': [12, 6],
  'bhajan.durge': [12, 7],
  'bhajan.loadingTitle': [12, 8],
  'bhajan.loadingChannel': [12, 9],
  'bhajan.defaultTitle': [12, 10],
  'bhajan.defaultSinger': [12, 11],
  'bhajan.emptyTitle': [12, 12],
  'bhajan.emptySubtitle': [12, 13],
  'bhajan.timing': [12, 14],
  'bhajan.watchNow': [12, 15],
  'notification.empty': [13, 1],
  'gallery.title': [14, 1],
  'gallery.playVideo': [14, 2],
  'gallery.openPhoto': [14, 3],
  'sidebar.close': [15, 1],
  'donate.donateNow': [16, 1],
  'donate.progress': [16, 2],
  'stories.topStories': [4, 6],
  'dashboard.job': [9, 40],
  'jobs.title': [17, 1],
  'jobs.findJob': [17, 2],
  'jobs.myApplication': [17, 3],
  'jobs.all': [17, 4],
  'jobs.fullTime': [17, 5],
  'jobs.partTime': [17, 6],
  'jobs.fresher': [17, 7],
  'jobs.internship': [17, 8],
  'jobs.view': [17, 9],
  'jobs.apply': [17, 10],
  'services.title': [18, 1],
  'services.location': [18, 2],
  'services.locationSearch': [18, 3],
  'services.allLocations': [18, 4],
  'services.myLocation': [18, 5],
  'services.selectLocation': [18, 6],
  'services.state': [18, 7],
  'services.district': [18, 8],
  'services.taluk': [18, 9],
  'services.city': [18, 10],
  'services.profession': [18, 11],
  'services.contactNumber': [18, 12],
  'services.noMembersFound': [18, 13],
  'services.tryChangingFilters': [18, 14],
  'services.noSavedLocation': [18, 15],
  'services.locationNotAvailable': [18, 16],
  'services.select': [18, 17],
  'services.selectState': [18, 18],
  'services.selectDistrict': [18, 19],
  'services.selectTaluk': [18, 20],
  'player.back': [19, 1],
  'player.liveProgram': [19, 2],
  'player.open': [19, 3],
  'player.openInYoutube': [19, 4],
  'player.unavailable': [19, 5],
  'player.videoUnavailable': [19, 6],
  'player.restrictedHint': [19, 7],
  'player.unavailableBody': [19, 8],
  'player.webPlayerUnavailable': [19, 9],
  'player.couldNotLoad': [19, 10],
  'otp.verifiedTitle': [3, 1],
  'otp.verifiedSubtitle': [3, 2],
};

const translations = {
  en: {
    'common.alert': 'Alert',
    'common.cancel': 'Cancel',
    'common.okay': 'Okay',
    'auth.sessionExpiredTitle': 'Error',
    'auth.sessionExpiredMessage': 'Your session expired because this account was signed in on another device. Please sign in again.',
    'common.continue': 'Continue',
    'common.search': 'Search',
    'common.update': 'Update',
    'common.logout': 'Logout',
    'languageSelect.title': 'Choose your language',
    'languageSelect.placeholder': 'Select your language',
    'phoneAuth.title': 'Enter Your Mobile Number',
    'phoneAuth.subtitle': 'Please enter your mobile number to continue',
    'phoneAuth.placeholder': 'Enter phone number',
    'phoneAuth.invalidPhone': 'Invalid phone number',
    'phoneAuth.enterPhone': 'Please enter phone number',
    'otp.verifyTitle': 'Verify OTP',
    'otp.enterCode': 'Enter the 6 Digit code sent to {phone}',
    'otp.enterSixDigit': 'Please enter 6 digit OTP',
    'otp.phoneMissing': 'Phone number is missing. Please login again.',
    'otp.notGeneratedTitle': 'OTP Not Generated',
    'otp.incorrectTitle': 'Incorrect OTP',
    'otp.incorrectSubtitle': 'The One-Time Password you entered is incorrect.\nYou can try again or resend OTP in {seconds} seconds.',
    'otp.resendAfterError': '{message}\nYou can resend OTP in {seconds} seconds.',
    'otp.resendWait': 'Request to resend OTP in {mm}:{ss} ({seconds})',
    'otp.resendWaitWithTimer': 'Request to resend OTP in {mm}:{ss} ({seconds})',
    'otp.timerSeconds': '{seconds}s',
    'otp.didntReceive': "Didn't receive OTP?",
    'otp.resend': 'Resend OTP',
    'otp.error.default': 'Unable to process OTP. Please try again.',
    'dashboard.home': 'Home',
    'dashboard.donate': 'Donate',
    'dashboard.live': 'Live',
    'dashboard.stories': 'Stories',
    'dashboard.gallery': 'Gallery',
    'dashboard.topStories': 'Top Stories',
    'dashboard.notifications': 'Notifications',
    'dashboard.needsDonate': 'Needs & Donate',
    'dashboard.careerJob': 'Career and Job',
      'dashboard.tutorial': 'Tutorial',
      'dashboard.calendar': 'Calendar',
      'dashboard.bhajan': 'Bhajan',
      'dashboard.hinduCalendar': 'Hindu Calendar',
      'dashboard.job': 'Job',
      'stories.topStories': 'Top Stories',
      'livePrograms.title': 'Live Programs',
    'stories.education': 'Education',
    'donate.categoryMedical': 'Medical',
    'donate.categoryFood': 'Food',
    'donate.categoryMarriage': 'Marriage',
    'donate.noResults': 'No results found',
    'donate.donateNow': 'Donate Now',
    'donate.progress': '{raised} raised of {goal}',
    'memberRegistration.title': 'Member Registration',
    'memberRegistration.memberName': 'Member Name',
    'memberRegistration.firstNamePlaceholder': 'Full Name',
    'memberRegistration.surnamePlaceholder': 'Poojary',
    'memberRegistration.surname': 'Surname',
    'memberRegistration.gender': 'Gender',
    'memberRegistration.genderMale': 'Male',
    'memberRegistration.genderFemale': 'Female',
    'memberRegistration.genderOther': 'Other',
    'memberRegistration.pangada': 'Pangada',
    'memberRegistration.selectPangada': 'Select Pangada',
    'memberRegistration.address': 'Address',
    'memberRegistration.enterAddress': 'Enter Address',
    'memberRegistration.postalCode': 'Postal Code',
    'memberRegistration.enterPostalCode': 'Enter Postal Code',
    'memberRegistration.location': 'Location',
    'memberRegistration.selectState': 'Select State',
    'memberRegistration.selectDistrict': 'Select District',
    'memberRegistration.selectCity': 'Select City',
    'memberRegistration.selectTaluk': 'Select Taluk',
    'memberRegistration.selectArea': 'Select Area',
    'memberRegistration.selectCityVillage': 'Select City/Village',
    'memberRegistration.selectSangha': 'Select Sangha',
    'memberRegistration.loadingLocations': 'Loading Locations...',
    'memberRegistration.noLocationsAvailable': 'No Locations Available',
    'memberRegistration.selectStateFirst': 'Select State First',
    'memberRegistration.noDistrictAvailable': 'No District Available',
    'memberRegistration.noCityAvailable': 'No City Available',
    'memberRegistration.selectDistrictFirst': 'Select District First',
    'memberRegistration.noTalukAvailable': 'No Taluk Available',
    'memberRegistration.selectCityFirst': 'Select City First',
    'memberRegistration.selectTalukFirst': 'Select Taluk First',
    'memberRegistration.noCityVillageAvailable': 'No City/Village Available',
    'memberRegistration.noAreaAvailable': 'No Area Available',
    'memberRegistration.selectCityVillageFirst': 'Select City/Village First',
    'memberRegistration.noSanghaAvailable': 'No Sangha Available',
    'memberRegistration.professionBusiness': 'Profession/ Business',
    'memberRegistration.selectProfessionType': 'Select Profession Type',
    'memberRegistration.selectOption': 'Select Option',
    'memberRegistration.selectProfessionTypeFirst': 'Select Profession Type First',
    'memberRegistration.enterProfession': 'Enter Profession',
    'memberRegistration.register': 'Register',
    'memberRegistration.requiredFields': 'Please fill all required fields: {fields}.',
    'memberRegistration.invalidNameFields': 'Only alphabetic characters are allowed in member name fields.',
    'memberRegistration.enterProfessionDetails': 'Please enter profession details.',
    'memberRegistration.phoneMissing': 'Phone number is missing. Please login again.',
    'memberRegistration.saveError': 'Unable to save member details. Please try again.',
    'memberRegistration.professionBusinessValue': 'Business',
    'memberRegistration.professionJobValue': 'Job',
    'memberRegistration.professionRetail': 'Retail',
    'memberRegistration.professionWholesale': 'Wholesale',
    'memberRegistration.professionManufacturing': 'Manufacturing',
    'memberRegistration.professionServices': 'Services',
    'memberRegistration.professionGovernment': 'Government',
    'memberRegistration.professionPrivate': 'Private',
    'memberRegistration.professionSkilledWorker': 'Skilled Worker',
    'profile.title': 'Profile',
    'profile.edit': 'Edit',
    'profile.settings': 'Settings',
    'profile.language': 'Language',
    'profile.legal': 'Legal',
    'profile.terms': 'Terms & Conditions',
    'profile.privacy': 'Privacy Policy',
    'profile.contacts': 'Contacts',
    'profile.memberId': 'Member ID: ',
    'profile.gender': 'Gender',
    'profile.mobileNo': 'Mobile No',
    'profile.postalCode': 'Postal Code',
    'profile.relatedSanghaLabel': 'Related Sangha',
    'profile.professionBusiness': 'Profession/ Business',
    'profile.updatePhoto': 'Update Profile Photo',
    'profile.choosePhotoHint': 'Choose a photo from your camera or gallery.',
    'profile.openCamera': 'Open Camera',
    'profile.openGallery': 'Open Gallery',
    'profile.removePhoto': 'Remove Photo',
    'profile.tapOutsideToClose': 'Tap outside to close',
    'profile.noMemberProfile': 'No member profile found.',
    'profile.updatePhotoError': 'Unable to update profile photo. Please try again.',
    'profile.logoutConfirmTitle': 'Logout',
    'profile.logoutConfirmMessage': 'Are you sure you want to logout?',
    'profile.logoutError': 'Unable to logout. Please try again.',
    'profile.languageModalTitle': 'Choose Language',
    'editProfile.title': 'Edit Profile',
    'editProfile.fullName': 'Name',
    'editProfile.fullNamePlaceholder': 'Full Name',
    'editProfile.gender': 'Gender',
    'editProfile.profession': 'Profession',
    'editProfile.selectProfession': 'Select Profession',
    'editProfile.selectProfessionFirst': 'Select Profession First',
    'editProfile.selectBusinessType': 'Select Business Type',
    'editProfile.selectJobType': 'Select Job Type',
    'editProfile.noMemberProfile': 'No member profile found.',
    'editProfile.enterFullName': 'Please enter full name.',
    'editProfile.invalidFullName': 'Only alphabetic characters are allowed in the full name field.',
    'editProfile.enterProfessionDetails': 'Please enter profession details.',
    'editProfile.updateError': 'Unable to update profile. Please try again.',
    'editProfile.cancel': 'Cancel',
    'bhajan.title': 'Bhajan',
    'bhajan.all': 'All',
    'bhajan.liked': 'Liked',
    'bhajan.govinda': 'Govinda',
    'bhajan.krishna': 'Krishna',
    'bhajan.ram': 'Ram',
    'bhajan.durge': 'Durge',
    'bhajan.loadingTitle': 'Loading title...',
    'bhajan.loadingChannel': 'Loading channel...',
    'bhajan.defaultTitle': 'Bhajan Video',
    'bhajan.defaultSinger': 'YouTube Channel',
    'bhajan.emptyTitle': 'No bhajans found',
    'bhajan.emptySubtitle': 'Try searching by title, singer, or category.',
    'bhajan.timing': 'Timing',
    'bhajan.watchNow': 'Watch Now',
    'notification.empty': 'No notifications available',
    'gallery.title': 'Gallery',
    'gallery.playVideo': 'Play video',
    'gallery.openPhoto': 'Open photo',
    'sidebar.close': 'Close menu',
    'jobs.title': 'Career and Job',
    'jobs.findJob': 'Find a Job',
    'jobs.myApplication': 'My Application',
    'jobs.all': 'All',
    'jobs.fullTime': 'Full-Time',
    'jobs.partTime': 'Part-Time',
    'jobs.fresher': 'Fresher',
    'jobs.internship': 'Internship',
    'jobs.view': 'View',
    'jobs.apply': 'Apply',
    'services.title': 'Services',
    'services.location': 'Location',
    'services.locationSearch': 'Location Search',
    'services.allLocations': 'All Locations',
    'services.myLocation': 'My Location',
    'services.selectLocation': 'Select Location',
    'services.state': 'State',
    'services.district': 'District',
    'services.taluk': 'Taluk',
    'services.area': 'Area',
    'services.city': 'City',
    'services.profession': 'Profession',
    'services.contactNumber': 'Contact Number',
    'services.noMembersFound': 'No members found',
    'services.tryChangingFilters': 'Try changing location, category, or search.',
    'services.noSavedLocation': 'No saved location found',
    'services.locationNotAvailable': 'Location not available',
    'services.select': 'Select',
    'services.selectState': 'Select state',
    'services.selectDistrict': 'Select district',
    'services.selectTaluk': 'Select taluk',
    'player.back': 'Back',
    'player.liveProgram': 'Live Program',
    'player.open': 'Open',
    'player.openInYoutube': 'Open in YouTube',
    'player.unavailable': 'Player unavailable',
    'player.videoUnavailable': 'Video unavailable',
    'player.restrictedHint': 'If this video is restricted by YouTube, use the button below.',
    'player.unavailableBody': 'This YouTube video cannot be played in-app, so you can open it directly.',
    'player.webPlayerUnavailable': 'This build does not have the in-app web player available yet. You can still open the video directly.',
    'player.couldNotLoad': 'We could not load this live program.',
    'otp.verifiedTitle': 'OTP Verified!',
    'otp.verifiedSubtitle': "You've successfully verified your mobile number.",
  },
};
//   en: {
//     'common.alert': 'Alert',
//     'common.cancel': 'Cancel',
//     'common.okay': 'Okay',
//     'common.continue': 'Continue',
//     'common.search': 'Search',
//     'common.update': 'Update',
//     'common.logout': 'Logout',
// 'common.cancel': 'Cancel',
//     'common.logout': 'Logout',
//     'languageSelect.title': 'Choose your language',
//     'languageSelect.placeholder': 'Select your language',
//     'profile.memberId': 'Member ID: ',
//     'profile.gender': 'Gender',
//     'profile.mobileNo': 'Mobile No',
//     'profile.pangada': 'Pangada',
//     'profile.address': 'Address',
//     'profile.location': 'Location',
//     'profile.relatedSangha': 'Related Sangha',
//     'profile.professionBusiness': 'Profession/ Business',
//     'profile.logoutConfirmTitle': 'Logout',
//     'profile.logoutError': 'Unable to logout. Please try again.',
// //     'languageSelect.title': 'Choose Your Language',
//     'languageSelect.placeholder': 'Select Language',
//     'phoneAuth.title': 'Enter Your Mobile Number',
//     'phoneAuth.subtitle': 'Please enter your mobile number to continue',
//     'phoneAuth.placeholder': 'Enter phone number',
//     'phoneAuth.invalidPhone': 'Invalid phone number',
//     'phoneAuth.enterPhone': 'Please enter phone number',
//     'otp.verifyTitle': 'Verify OTP',
//     'otp.enterCode': 'Enter the 6 Digit code sent to {phone}',
//     'otp.enterSixDigit': 'Please enter 6 digit OTP',
//     'otp.stillSending': 'OTP session is not ready yet. Please request OTP again.',
//     'otp.firebaseMissing': 'OTP service is not configured.',
//     'otp.phoneMissing': 'Phone number is missing. Please login again.',
//     'otp.notGeneratedTitle': 'OTP Not Generated',
//     'otp.incorrectTitle': 'Incorrect OTP',
//     'otp.incorrectSubtitle': 'The One-Time Password you entered is incorrect.\nYou can try again or resend OTP in {seconds} seconds.',
//     'otp.resendAfterError': '{message}\nYou can resend OTP in {seconds} seconds.',
//     'otp.resendWait': 'Request to resend OTP in {mm}:{ss} ({seconds})',
//     'otp.resendWaitWithTimer': 'Request to resend OTP in {mm}:{ss} ({seconds})',
//     'otp.timerSeconds': '{seconds}s',
//     'otp.didntReceive': "Didn't receive OTP?",
//     'otp.resend': 'Resend OTP',
//     'otp.sending': 'Sending...',
//     'otp.error.invalid-phone-number': 'Invalid phone number. Please go back and try again.',
//     'otp.error.invalid-verification-code': 'Invalid OTP. Please check the code and try again.',
//     'otp.error.session-expired': 'This OTP has expired. Please request a new OTP.',
//     'otp.error.quota-exceeded': 'OTP quota exceeded for this project. Please try again later.',
//     'otp.error.too-many-requests': 'Too many OTP requests. Please wait before trying again.',
//     'otp.error.captcha-check-failed': 'Phone verification failed app verification. Please try again.',
//     'otp.error.network-request-failed': 'Network error while verifying OTP. Check your connection and try again.',
//     'otp.error.app-not-authorized': 'OTP verification is not configured for this app yet.',
//     'otp.error.missing-client-identifier': 'OTP verification is missing required app configuration.',
//     'otp.error.operation-not-allowed': 'OTP sign-in is not enabled for this app.',
//     'otp.error.default': 'Unable to process OTP. Please try again.',
//     'dashboard.home': 'Home',
//     'dashboard.donate': 'Donate',
//     'dashboard.live': 'Live',
//     'dashboard.stories': 'Stories',
//     'dashboard.gallery': 'Gallery',
//     'dashboard.notifications': 'Notifications',
//     'dashboard.needsDonate': 'Needs & Donate',
//     'dashboard.careerJob': 'Career and Job',
//     'stories.education': 'Education',
//     'donate.categoryMedical': 'Medical',
//     'donate.categoryFood': 'Food',
//     'donate.categoryMarriage': 'Marriage',
//     'donate.noResults': 'No results found',
//     'profile.memberId': 'Member ID:',
//     'profile.gender': 'Gender:',
//     'profile.mobileNo': 'Mobile No:',
//     'profile.pangada': 'Pangada:',
//     'profile.address': 'Address:',
//     'profile.location': 'Location:',
//     'profile.relatedSangha': 'Related Sangha:',
//     'profile.professionBusiness': 'Profession/ Business:',
//     'profile.edit': 'Edit',
//     'profile.settings': 'Settings',
//     'profile.language': 'Language',
//     'profile.legal': 'Legal',
//     'profile.terms': 'Terms & Conditions',
//     'profile.privacy': 'Privacy Policy',
//     'profile.contacts': 'Contacts',
//     'profile.updatePhoto': 'Update Profile Photo',
//     'profile.choosePhotoHint': 'Choose a photo from your camera or gallery.',
//     'profile.openCamera': 'Open Camera',
//     'profile.openGallery': 'Open Gallery',
//     'profile.removePhoto': 'Remove Photo',
//     'profile.tapOutsideToClose': 'Tap outside to close',
//     'profile.noMemberProfile': 'No member profile found.',
//     'profile.updatePhotoError': 'Unable to update profile photo. Please try again.',
//     'profile.logoutConfirmTitle': 'Logout',
//     'profile.logoutConfirmMessage': 'Are you sure you want to logout?',
//     'profile.logoutError': 'Unable to logout. Please try again.',
//     'profile.languageModalTitle': 'Choose Language',
//     'profile.title': 'Profile',
//     'memberRegistration.title': 'Member Registration',
//     'memberRegistration.memberName': 'Member name',
//     'memberRegistration.firstNamePlaceholder': 'Rahul',
//     'memberRegistration.surnamePlaceholder': 'Poojary',
//     'memberRegistration.surname': 'Surname',
//     'memberRegistration.gender': 'Gender',
//     'memberRegistration.genderMale': 'Male',
//     'memberRegistration.genderFemale': 'Female',
//     'memberRegistration.genderOther': 'Other',
//     'memberRegistration.pangada': 'Pangada',
//     'memberRegistration.selectPangada': 'Select Pangada',
//     'memberRegistration.address': 'Address',
//     'memberRegistration.enterAddress': 'Enter Address',
//     'memberRegistration.location': 'Location',
//     'memberRegistration.selectState': 'Select State',
//     'memberRegistration.selectDistrict': 'Select District',
//     'memberRegistration.selectTaluk': 'Select Taluk',
//     'memberRegistration.selectCityVillage': 'Select City/Village',
//     'memberRegistration.selectSangha': 'Select Sangha',
//     'memberRegistration.loadingLocations': 'Loading Locations...',
//     'memberRegistration.noLocationsAvailable': 'No Locations Available',
//     'memberRegistration.selectStateFirst': 'Select State First',
//     'memberRegistration.noDistrictAvailable': 'No District Available',
//     'memberRegistration.selectDistrictFirst': 'Select District First',
//     'memberRegistration.noTalukAvailable': 'No Taluk Available',
//     'memberRegistration.selectTalukFirst': 'Select Taluk First',
//     'memberRegistration.noCityVillageAvailable': 'No City/Village Available',
//     'memberRegistration.selectCityVillageFirst': 'Select City/Village First',
//     'memberRegistration.noSanghaAvailable': 'No Sangha Available',
//     'memberRegistration.professionBusiness': 'Profession/ Business',
//     'memberRegistration.selectProfessionType': 'Select Profession Type',
//     'memberRegistration.selectOption': 'Select Option',
//     'memberRegistration.selectProfessionTypeFirst': 'Select Profession Type First',
//     'memberRegistration.enterProfession': 'Enter Profession',
//     'memberRegistration.register': 'Register',
//     'memberRegistration.requiredFields': 'Please fill all required fields: {fields}.',
//     'memberRegistration.invalidNameFields': 'Only alphabetic characters are allowed in member name fields.',
//     'memberRegistration.enterProfessionDetails': 'Please enter profession details.',
//     'memberRegistration.phoneMissing': 'Phone number is missing. Please login again.',
//     'memberRegistration.saveError': 'Unable to save member details. Please try again.',
//     'memberRegistration.professionBusinessValue': 'Business',
//     'memberRegistration.professionJobValue': 'Job',
//     'memberRegistration.professionRetail': 'Retail',
//     'memberRegistration.professionWholesale': 'Wholesale',
//     'memberRegistration.professionManufacturing': 'Manufacturing',
//     'memberRegistration.professionServices': 'Services',
//     'memberRegistration.professionGovernment': 'Government',
//     'memberRegistration.professionPrivate': 'Private',
//     'memberRegistration.professionSkilledWorker': 'Skilled Worker',
//     'editProfile.title': 'Edit Profile',
//     'editProfile.fullName': 'Member Name',
//     'editProfile.fullNamePlaceholder': 'Rahul Poojary',
//     'editProfile.gender': 'Gender',
//     'editProfile.profession': 'Profession',
//     'editProfile.selectProfession': 'Select Profession',
//     'editProfile.selectProfessionFirst': 'Select Profession First',
//     'editProfile.selectBusinessType': 'Select Business Type',
//     'editProfile.selectJobType': 'Select Job Type',
//     'editProfile.noMemberProfile': 'No member profile found.',
//     'editProfile.enterFullName': 'Please enter full name.',
//     'editProfile.invalidFullName': 'Only alphabetic characters are allowed in the full name field.',
//     'editProfile.enterProfessionDetails': 'Please enter profession details.',
//     'editProfile.updateError': 'Unable to update profile. Please try again.',
//     'editProfile.cancel': 'Cancel',
//     'bhajan.title': 'Bhajan',
//     'bhajan.all': 'All',
//     'bhajan.liked': 'Liked',
//     'bhajan.govinda': 'Govinda',
//     'bhajan.krishna': 'Krishna',
//     'bhajan.ram': 'Ram',
//     'bhajan.durge': 'Durge',
//     'bhajan.loadingTitle': 'Loading title...',
//     'bhajan.loadingChannel': 'Loading channel...',
//     'bhajan.defaultTitle': 'Bhajan Video',
//     'bhajan.defaultSinger': 'YouTube Channel',
//     'bhajan.emptyTitle': 'No bhajans found',
//     'bhajan.emptySubtitle': 'Try searching by title, singer, or category.',
//     'bhajan.timing': 'Timing',
//     'bhajan.watchNow': 'Watch Now',
//     'notification.empty': 'No notifications available',
//     'gallery.title': 'Gallery',
//     'gallery.playVideo': 'Play video',
//     'gallery.openPhoto': 'Open photo',
//     'sidebar.close': 'Close menu',
//     'donate.donateNow': 'Donate Now',
//     'donate.progress': '{raised} raised of {goal}',
//     'jobs.title': 'Career and Job',
//     'jobs.findJob': 'Find a Job',
//     'jobs.myApplication': 'My Application',
//     'jobs.all': 'All',
//     'jobs.fullTime': 'Full-Time',
//     'jobs.partTime': 'Part-Time',
//     'jobs.fresher': 'Fresher',
//     'jobs.internship': 'Internship',
//     'jobs.view': 'View',
//     'jobs.apply': 'Apply',
//     'services.title': 'Services',
//     'services.location': 'Location',
//     'services.locationSearch': 'Location Search',
//     'services.allLocations': 'All Locations',
//     'services.myLocation': 'My Location',
//     'services.selectLocation': 'Select Location',
//     'services.state': 'State',
//     'services.district': 'District',
//     'services.taluk': 'Taluk',
//     'services.city': 'City',
//     'services.profession': 'Profession',
//     'services.contactNumber': 'Contact Number',
//     'services.noMembersFound': 'No members found',
//     'services.tryChangingFilters': 'Try changing location, category, or search.',
//     'services.noSavedLocation': 'No saved location found',
//     'services.locationNotAvailable': 'Location not available',
//     'services.select': 'Select',
//     'services.selectState': 'Select state',
//     'services.selectDistrict': 'Select district',
//     'services.selectTaluk': 'Select taluk',
//     'player.back': 'Back',
//     'player.liveProgram': 'Live Program',
//     'player.open': 'Open',
//     'player.openInYoutube': 'Open in YouTube',
//     'player.unavailable': 'Player unavailable',
//     'player.videoUnavailable': 'Video unavailable',
//     'player.restrictedHint': 'If this video is restricted by YouTube, use the button below.',
//     'player.unavailableBody': 'This YouTube video cannot be played in-app, so you can open it directly.',
//     'player.webPlayerUnavailable': 'This build does not have the in-app web player available yet. You can still open the video directly.',
//     'player.couldNotLoad': 'We could not load this live program.',
//     'otp.verifiedTitle': 'OTP Verified!',
//     'otp.verifiedSubtitle': "You've successfully verified your mobile number.",
//   },
// };

const AppLanguageContext = createContext(null);

export function AppLanguageProvider({ children }) {
  const [languageCode, setLanguageCode] = useState(DEFAULT_LANGUAGE_CODE);
  const [languageId, setLanguageId] = useState(DEFAULT_LANGUAGE_ID);
  const [languageOptions, setLanguageOptions] = useState(
    FALLBACK_LANGUAGE_OPTIONS,
  );
  const [localizedStringMap, setLocalizedStringMap] = useState(
    EMPTY_LOCALIZED_STRING_MAP,
  );
  const [defaultLocalizedStringMap, setDefaultLocalizedStringMap] = useState(
    EMPTY_LOCALIZED_STRING_MAP,
  );
  const [localizedStringsLoading, setLocalizedStringsLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    Promise.all([
      AsyncStorage.getItem(LANGUAGE_STORAGE_KEY),
      AsyncStorage.getItem(LANGUAGE_ID_STORAGE_KEY),
      AsyncStorage.getItem(LOCALIZED_STRING_STORAGE_KEY),
    ])
      .then(([savedCode, savedId, savedStrings]) => {
        if (!mounted) {
          return;
        }

        if (savedCode) {
          setLanguageCode(savedCode);
        }

        if (savedId) {
          const parsedId = Number(savedId);
          if (Number.isFinite(parsedId) && parsedId > 0) {
            setLanguageId(parsedId);
          }
        }

        if (savedStrings) {
          try {
            const parsedStrings = JSON.parse(savedStrings);
            const savedMap = buildLocalizedStringMap(parsedStrings);
            if (Object.keys(savedMap).length) {
              setLocalizedStringMap(savedMap);
            }
          } catch (error) {}
        }
      })
      .catch(() => {});

    fetchLanguageOptions()
      .then(options => {
        if (mounted && options.length) {
          setLanguageOptions(options);
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  const loadLocalizedStrings = useCallback(
    async ({ requestedLanguageCode, requestedLanguageId }) => {
      const normalizedCode = String(
        requestedLanguageCode || DEFAULT_LANGUAGE_CODE,
      ).toLowerCase();
      const normalizedId = Number(requestedLanguageId || 0);
      const localizedItems = await fetchLocalizedStrings({
        languageCode: normalizedCode,
        languageId: normalizedId,
      });

      const localizedMap = localizedItems.length
        ? buildLocalizedStringMap(localizedItems)
        : EMPTY_LOCALIZED_STRING_MAP;

      return {
        localizedItems,
        localizedMap,
      };
    },
    [],
  );

  useEffect(() => {
    let mounted = true;

    loadLocalizedStrings({
      requestedLanguageCode: DEFAULT_LANGUAGE_CODE,
      requestedLanguageId: DEFAULT_LANGUAGE_ID,
    })
      .then(({ localizedMap }) => {
        if (mounted) {
          setDefaultLocalizedStringMap(localizedMap);
        }
      })
      .catch(() => {
        if (mounted) {
          setDefaultLocalizedStringMap(EMPTY_LOCALIZED_STRING_MAP);
        }
      });

    return () => {
      mounted = false;
    };
  }, [loadLocalizedStrings]);

  useEffect(() => {
    let mounted = true;
    setLocalizedStringsLoading(true);

    loadLocalizedStrings({
      requestedLanguageCode: languageCode,
      requestedLanguageId: languageId,
    })
      .then(async ({ localizedItems, localizedMap }) => {
        if (!mounted) {
          return;
        }

        setLocalizedStringMap(localizedMap);

        if (localizedItems.length) {
          await AsyncStorage.setItem(
            LOCALIZED_STRING_STORAGE_KEY,
            JSON.stringify(localizedItems),
          );
        }
      })
      .catch(() => {
        if (mounted) {
          setLocalizedStringMap(EMPTY_LOCALIZED_STRING_MAP);
        }
      })
      .finally(() => {
        if (mounted) {
          setLocalizedStringsLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [languageCode, languageId, loadLocalizedStrings]);

  const setLanguageSelection = useCallback(async language => {
    const normalizedCode = String(
      language?.code || DEFAULT_LANGUAGE_CODE,
    ).toLowerCase();
    const normalizedId = Number(language?.id || DEFAULT_LANGUAGE_ID);

    setLanguageCode(normalizedCode);
    setLanguageId(normalizedId);

    await AsyncStorage.multiSet([
      [LANGUAGE_STORAGE_KEY, normalizedCode],
      [LANGUAGE_ID_STORAGE_KEY, String(normalizedId)],
    ]);
  }, []);

  const setLanguageByCode = useCallback(
    async code => {
      const normalizedCode = String(
        code || DEFAULT_LANGUAGE_CODE,
      ).toLowerCase();
      const language =
        languageOptions.find(item => item.code === normalizedCode) ||
        FALLBACK_LANGUAGE_OPTIONS.find(item => item.code === normalizedCode) ||
        FALLBACK_LANGUAGE_OPTIONS[0];

      await setLanguageSelection(language);
    },
    [languageOptions, setLanguageSelection],
  );

  const setLanguageById = useCallback(
    async id => {
      const normalizedId = Number(id || DEFAULT_LANGUAGE_ID);
      const language =
        languageOptions.find(item => Number(item.id) === normalizedId) ||
        FALLBACK_LANGUAGE_OPTIONS.find(
          item => Number(item.id) === normalizedId,
        ) ||
        FALLBACK_LANGUAGE_OPTIONS[0];

      await setLanguageSelection(language);
    },
    [languageOptions, setLanguageSelection],
  );

  const selectedLanguage = useMemo(() => {
    return (
      languageOptions.find(item => Number(item.id) === Number(languageId)) ||
      languageOptions.find(item => item.code === languageCode) ||
      FALLBACK_LANGUAGE_OPTIONS.find(
        item => Number(item.id) === Number(languageId),
      ) ||
      FALLBACK_LANGUAGE_OPTIONS.find(item => item.code === languageCode) ||
      FALLBACK_LANGUAGE_OPTIONS[0]
    );
  }, [languageCode, languageId, languageOptions]);

  const t = useCallback(
    (key, params) => {
      const mappedKey = API_TRANSLATION_KEY_MAP[key];
      const apiTemplate = mappedKey
        ? localizedStringMap[mappedKey[0]]?.[mappedKey[1]] ??
          defaultLocalizedStringMap[mappedKey[0]]?.[mappedKey[1]]
        : '';
      const template =
        (apiTemplate || translations[languageCode]?.[key]) ??
        translations[DEFAULT_LANGUAGE_CODE]?.[key] ??
        key;

      return interpolateTemplate(template, params);
    },
    [defaultLocalizedStringMap, languageCode, localizedStringMap],
  );

  const getLocalizedString = useCallback(
    (moduleId, stringId, fallback = '') => {
      return (
        localizedStringMap[moduleId]?.[stringId] ??
        defaultLocalizedStringMap[moduleId]?.[stringId] ??
        fallback ??
        ''
      );
    },
    [defaultLocalizedStringMap, localizedStringMap],
  );

  const value = useMemo(
    () => ({
      languageCode,
      languageId,
      languageOptions,
      selectedLanguage,
      localizedStringsLoading,
      setLanguageByCode,
      setLanguageById,
      getLocalizedString,
      t,
    }),
    [
      getLocalizedString,
      languageCode,
      languageId,
      languageOptions,
      localizedStringsLoading,
      selectedLanguage,
      setLanguageByCode,
      setLanguageById,
      t,
    ],
  );

  return (
    <AppLanguageContext.Provider value={value}>
      {children}
    </AppLanguageContext.Provider>
  );
}

export function useAppLanguage() {
  const context = useContext(AppLanguageContext);

  if (!context) {
    throw new Error('useAppLanguage must be used within AppLanguageProvider');
  }

  return context;
}
