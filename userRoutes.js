import express from 'express';
import { 
    registerUser,
     loginUser, 
     getUser, 
     updateUser,
     getProfile,
     verifyOtp,
     getNearestVendors,
     addCoins,
     getUserCoinsById,
     toggleFavoriteCoupon,
     getAllMyFavoriteCoupons,
     generateQuiz,
     uploadProfile,
     addOrUpdateUserSteps,
     getUserStepsHistory,
     updateUserLocation,
     getAllGuideVideos,
     getCouponByUserId,
     submitFeedback,
     sendCoins,
     getCoinHistory,
     submitVendorFeedback,
     generateContent,
     getChat,
     sendMessage,
     submitContactForm,
     claimCoupon,
     getActiveCoupons,
     addChatMember,
     getChatMembers,
     acceptChatMember,
     getNotifications,
     getMCQQuestions,
     getFunFacts,
     getLatestNews,
     getAllSpinRewards,
     addCoupons,
     getUserCouponsById,
     getSurveysByVendor,
     submitSurveyResponse,
     getCoinTransactionHistory,
     sendInfoRequest,
     acceptUserInfoRequest,
     getUserInfoIfAccepted,
     deleteNotifications,
     getCouponHistory,
     submitQuiz,
     getTopPerformers,
     getQuiz,
     getUsersExcludingChatMembers,
     getUserCouponCode,
     getAllFunFacts,
     getAllNews,
     getUserQuizzes,
     deleteAccount,
     confirmDeleteAccount,
     deleteUser,
     getCoinHistoryByUserId,
     declineChatMember,
     spinWheel,
     getUserFeedback,
    } from '../Controller/UserController.js'; // Import UserController
const router = express.Router();

import { uploadProfileImage } from '../config/multerConfig.js';
// Registration Route
router.post('/register', registerUser);

// Login Route
router.post('/login', loginUser);
router.post("/verify-otp/:userId", verifyOtp);
// Get user details (GET)
router.get('/get-user/:userId', getUser);  // Adding a middleware to verify JWT token
router.get('/nearest-vendors/:userId', getNearestVendors);

// Update user details (PUT)
router.put('/update-user/:userId', updateUser);  // Adding a middleware to verify JWT token
// Create a new profile with Form Data (including profile image)

// Get the user profile by userId
router.get('/get-profile/:id', getProfile);  // Get profile by userId

router.post('/addcoins/:userId', addCoins);  // Adding a middleware to verify JWT token
router.post('/addcoupons/:userId', addCoupons);  // Adding a middleware to verify JWT token
router.post('/send-coins/:senderId', sendCoins);
router.get('/transactionhistory/:userId1/:userId2', getCoinTransactionHistory);
router.get('/coin-history/:senderId/:receiverId', getCoinHistory);
router.get('/allcoins/:userId', getUserCoinsById);
router.get('/allcoupons/:userId', getUserCouponsById);  // Adding a middleware to verify JWT token
router.post('/addfvrtcoupon', toggleFavoriteCoupon);  // Adding a middleware to verify JWT token
router.get('/myfvrtcoupons/:userId', getAllMyFavoriteCoupons);  // Adding a middleware to verify JWT token
router.get('/quizz', generateQuiz);

router.post('/create-profileimage/:userId', uploadProfile);

// ✅ Route to add or update user's steps for today
router.post('/addsteps/:userId', addOrUpdateUserSteps);

// ✅ Route to get user's step history
router.get('/usersteps/:userId', getUserStepsHistory);

router.post('/addlocation/:userId', updateUserLocation);

router.get('/guidevideos/:userId', getAllGuideVideos);
router.get('/getcouponcode/:userId', getCouponByUserId);
router.post('/submitfeedback/:userId', submitFeedback);
router.get('/getfeedback/:userId', getUserFeedback);
router.post('/submitvendorfeedback/:userId', submitVendorFeedback);
router.post('/generate', generateContent);
router.get('/chat/:user1/:user2', getChat); // GET chat history
router.post('/sendmsg', sendMessage); // GET chat history
router.post('/contactus', submitContactForm); // GET chat history
router.post('/claimcoupon/:userId/:couponId', claimCoupon);
router.get('/getactivecoupons/:userId', getActiveCoupons);
router.get('/couponhistory/:userId', getCouponHistory);
router.post('/add-chat-member', addChatMember);
router.get('/chat-members/:userId', getChatMembers);
router.put('/accept-chat-member', acceptChatMember);
router.put('/decline-chat-member', declineChatMember);
router.get('/notifications/:userId', getNotifications);
router.delete('/deletenotifications/:userId', deleteNotifications);
router.get('/generate-quizzes', getMCQQuestions);
router.post('/submit-quizzes', submitQuiz);
router.get("/top-performers/:userId", getTopPerformers)
router.get('/generate-facts', getFunFacts);
router.get('/funfacts', getAllFunFacts);
router.get('/quizz', getQuiz);
router.get('/generate-news', getLatestNews);
router.get('/latestnews', getAllNews);
router.get("/spinrewards/:userId", getAllSpinRewards);
router.get('/getsurvey/:userId/:vendorId', getSurveysByVendor);
router.post('/submit-survey', submitSurveyResponse);


router.post('/request-info/:toUserId', sendInfoRequest);
router.post('/accept-info-request/:userId', acceptUserInfoRequest);
router.get('/getinfo/:targetUserId/:requesterId', getUserInfoIfAccepted);
router.get('/getallusers/:userId', getUsersExcludingChatMembers);
router.get("/reffralcode/:userId", getUserCouponCode);
router.get("/getquizzes/:userId", getUserQuizzes);


router.post('/deleteaccount', deleteAccount)
router.get('/confirm-delete-account/:token', confirmDeleteAccount);
router.delete('/delete-user/:userId', deleteUser);
router.get('/coinhistory/:userId', getCoinHistoryByUserId);
router.post("/spin/:userId", spinWheel);











export default router;
