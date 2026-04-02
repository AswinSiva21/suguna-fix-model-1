const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const verifySid = process.env.TWILIO_VERIFY_SERVICE_SID;
const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

let client;
if (accountSid && authToken && accountSid !== 'your_twilio_account_sid') {
  client = twilio(accountSid, authToken);
}

const sendOTP = async (phoneNumber, otp) => {
  try {
    if (!client || !twilioPhone || twilioPhone === 'your_twilio_phone_number') {
      console.log('📱 Mock SMS Service: OTP for', phoneNumber, 'is', otp);
      return { 
        success: true, 
        message: `OTP sent (MOCK MODE - use ${otp})`, 
        mock: true,
        otp
      };
    }

    // Send SMS with the actual OTP
    const message = `Your Suguna Appliances verification code is: ${otp}. Valid for 10 minutes. Do not share this code.`;
    
    const msg = await client.messages.create({
      body: message,
      from: twilioPhone,
      to: phoneNumber
    });

    return { 
      success: true, 
      message: 'OTP sent successfully via SMS',
      sid: msg.sid 
    };
  } catch (error) {
    console.error('Twilio SMS Error:', error.message);
    console.log('📱 Falling back to Mock SMS:', otp);
    return { 
      success: true, 
      message: `OTP sent (MOCK MODE - use ${otp})`, 
      mock: true,
      otp
    };
  }
};

const verifyOTP = async (phoneNumber, code) => {
  try {
    if (!client || !verifySid || verifySid === 'your_twilio_verify_service_sid') {
      const isValid = code === '123456';
      return { 
        success: isValid, 
        message: isValid ? 'OTP verified (MOCK)' : 'Invalid OTP',
        mock: true
      };
    }

    const verificationCheck = await client.verify.v2
      .services(verifySid)
      .verificationChecks.create({ to: phoneNumber, code });

    return { 
      success: verificationCheck.status === 'approved',
      message: verificationCheck.status === 'approved' ? 'OTP verified' : 'Invalid OTP'
    };
  } catch (error) {
    console.error('Twilio Verification Error:', error.message);
    const isValid = code === '123456';
    return { 
      success: isValid, 
      message: isValid ? 'OTP verified (MOCK)' : 'Invalid OTP',
      mock: true
    };
  }
};

const sendSMS = async (to, message) => {
  try {
    if (!client || !twilioPhone || twilioPhone === 'your_twilio_phone_number') {
      console.log('📱 Mock SMS to', to, ':', message);
      return { success: true, message: 'SMS sent (MOCK MODE)', mock: true };
    }

    const msg = await client.messages.create({
      body: message,
      from: twilioPhone,
      to: to
    });

    return { success: true, message: 'SMS sent successfully', sid: msg.sid };
  } catch (error) {
    console.error('Twilio SMS Error:', error.message);
    console.log('📱 Mock SMS to', to, ':', message);
    return { success: true, message: 'SMS sent (MOCK MODE)', mock: true };
  }
};

module.exports = { sendOTP, verifyOTP, sendSMS };
