import { useState, useRef, useEffect } from 'react';
import { Send, Camera, Loader2, Edit, RefreshCw, Flag } from 'lucide-react';
import { MessageBubble } from './MessageBubble';
import { MembershipCard } from './MembershipCard';
import { supabase } from '../lib/supabase';
import Tesseract from 'tesseract.js';

interface Message {
  id: string;
  type: 'bot' | 'user';
  content: string | JSX.Element;
  showAvatar?: boolean;
}

type Step = 'welcome' | 'otp' | 'voter-id' | 'processing' | 'confirmation';

interface ExtractedData {
  name: string;
  fatherName: string;
  epicNumber: string;
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState<Step>('welcome');
  const [inputValue, setInputValue] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [memberId, setMemberId] = useState<string>('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    addBotMessage(
      "Hello Comrades...!! Tamil Nadu Victory Society welcomes you warmly.. Please send your 10 digit mobile number to identify yourself."
    );
  }, []);

  const addBotMessage = (content: string | JSX.Element, showAvatar = true) => {
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          type: 'bot',
          content,
          showAvatar,
        },
      ]);
    }, 300);
  };

  const addUserMessage = (content: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'user',
        content,
      },
    ]);
  };

  const generateOTP = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  };

  const handlePhoneSubmit = async () => {
    if (inputValue.length !== 10 || !/^\d+$/.test(inputValue)) {
      alert('Please enter a valid 10-digit mobile number');
      return;
    }

    addUserMessage(inputValue);
    setPhoneNumber(inputValue);
    setInputValue('');

    const generatedOtp = generateOTP();

    try {
      const { data, error } = await supabase
        .from('campaign_members')
        .insert({
          phone_number: inputValue,
          otp: generatedOtp,
          otp_sent_at: new Date().toISOString(),
          is_verified: false,
          membership_confirmed: false,
        })
        .select()
        .maybeSingle();

      if (error) {
        if (error.code === '23505') {
          const { data: existingMember } = await supabase
            .from('campaign_members')
            .update({
              otp: generatedOtp,
              otp_sent_at: new Date().toISOString(),
            })
            .eq('phone_number', inputValue)
            .select()
            .maybeSingle();

          if (existingMember) {
            setMemberId(existingMember.id);
          }
        } else {
          console.error('Error creating member:', error);
        }
      } else if (data) {
        setMemberId(data.id);
      }
    } catch (err) {
      console.error('Database error:', err);
    }

    console.log('Generated OTP:', generatedOtp);

    addBotMessage(
      `Thank you for sharing your mobile number with Tamil Nadu Victory Club. We have sent an OTP to verify the mobile number you sent. Please type the OTP received on your mobile number and send it.`
    );
    setCurrentStep('otp');
  };

  const handleOTPSubmit = async () => {
    if (inputValue.length !== 4 || !/^\d+$/.test(inputValue)) {
      alert('Please enter a valid 4-digit OTP');
      return;
    }

    addUserMessage(inputValue);
    setOtp(inputValue);
    setInputValue('');

    try {
      const { data: member } = await supabase
        .from('campaign_members')
        .select('otp')
        .eq('phone_number', phoneNumber)
        .maybeSingle();

      if (member && member.otp === inputValue) {
        await supabase
          .from('campaign_members')
          .update({ is_verified: true })
          .eq('phone_number', phoneNumber);

        addBotMessage(
          "Thank you for linking your mobile number with Tamil Nadu Victory Association...!! Your voter ID number is required to become a member of Tamil Nadu Victory Association, so please send your voter ID number."
        );
        setCurrentStep('voter-id');
      } else {
        addBotMessage("Invalid OTP. Please try again or request a new OTP.", false);
      }
    } catch (err) {
      console.error('OTP verification error:', err);
      addBotMessage("Error verifying OTP. Please try again.", false);
    }
  };

  const handleResendOTP = async () => {
    const generatedOtp = generateOTP();

    try {
      await supabase
        .from('campaign_members')
        .update({
          otp: generatedOtp,
          otp_sent_at: new Date().toISOString(),
        })
        .eq('phone_number', phoneNumber);

      console.log('Resent OTP:', generatedOtp);
      addBotMessage("New OTP sent to your mobile number.", false);
    } catch (err) {
      console.error('Error resending OTP:', err);
    }
  };

  const handleEditPhone = () => {
    setCurrentStep('welcome');
    setPhoneNumber('');
    setInputValue('');
    addBotMessage("Please enter your 10-digit mobile number again.", false);
  };

  const handleVoterIdSubmit = async () => {
    if (!inputValue.trim()) {
      alert('Please enter your EPIC number');
      return;
    }

    addUserMessage(inputValue);

    const mockData: ExtractedData = {
      name: 'Sample Name',
      fatherName: 'Sample Father Name',
      epicNumber: inputValue,
    };

    setExtractedData(mockData);
    setInputValue('');

    try {
      await supabase
        .from('campaign_members')
        .update({
          epic_number: inputValue,
          name: mockData.name,
          father_name: mockData.fatherName,
        })
        .eq('phone_number', phoneNumber);
    } catch (err) {
      console.error('Error updating voter ID:', err);
    }

    addBotMessage(
      <MembershipCard
        name={mockData.name}
        fatherName={mockData.fatherName}
        epicNumber={mockData.epicNumber}
        phoneNumber={phoneNumber}
      />
    );
    setCurrentStep('confirmation');
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    addUserMessage('📷 Voter ID image uploaded');
    setIsProcessing(true);
    setCurrentStep('processing');
    addBotMessage(
      <div className="flex items-center gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Scanning your ID... please wait.</span>
      </div>,
      false
    );

    try {
      const result = await Tesseract.recognize(file, 'eng', {
        logger: (m) => console.log(m),
      });

      const text = result.data.text;
      console.log('OCR Result:', text);

      const epicMatch = text.match(/[A-Z]{3}[0-9]{7}/);
      const nameMatch = text.match(/(?:Name[:\s]+)([A-Z\s]+)/i);
      const fatherMatch = text.match(/(?:Father'?s? Name[:\s]+)([A-Z\s]+)/i);

      const data: ExtractedData = {
        epicNumber: epicMatch ? epicMatch[0] : 'NOT_FOUND',
        name: nameMatch ? nameMatch[1].trim() : 'Name Not Found',
        fatherName: fatherMatch ? fatherMatch[1].trim() : "Father's Name Not Found",
      };

      setExtractedData(data);

      try {
        await supabase
          .from('campaign_members')
          .update({
            epic_number: data.epicNumber,
            name: data.name,
            father_name: data.fatherName,
          })
          .eq('phone_number', phoneNumber);
      } catch (err) {
        console.error('Error updating data:', err);
      }

      setTimeout(() => {
        setIsProcessing(false);
        addBotMessage(
          <MembershipCard
            name={data.name}
            fatherName={data.fatherName}
            epicNumber={data.epicNumber}
            phoneNumber={phoneNumber}
          />,
          false
        );
        setCurrentStep('confirmation');
      }, 1000);
    } catch (error) {
      console.error('OCR Error:', error);
      setIsProcessing(false);
      addBotMessage(
        "Sorry, we couldn't read the ID card. Please try uploading a clearer image or type your EPIC number manually.",
        false
      );
      setCurrentStep('voter-id');
    }
  };

  const handleConfirm = async () => {
    try {
      await supabase
        .from('campaign_members')
        .update({ membership_confirmed: true })
        .eq('phone_number', phoneNumber);

      addBotMessage(
        "🎉 Congratulations! You are now a member of Tamil Nadu Victory Society. Thank you for joining AIyutham Campaign!",
        false
      );
      setCurrentStep('welcome');
    } catch (err) {
      console.error('Error confirming membership:', err);
    }
  };

  const handleRetake = () => {
    setExtractedData(null);
    setCurrentStep('voter-id');
    addBotMessage("Please upload your voter ID card again or type your EPIC number.", false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (currentStep === 'welcome') {
      handlePhoneSubmit();
    } else if (currentStep === 'otp') {
      handleOTPSubmit();
    } else if (currentStep === 'voter-id') {
      handleVoterIdSubmit();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <div className="bg-red-600 text-white p-4 shadow-lg">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <Flag className="w-8 h-8" />
          <div>
            <h1 className="text-xl font-bold">AIyutham Campaign</h1>
            <p className="text-sm text-red-100">Tamil Nadu Victory Society</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 max-w-4xl mx-auto w-full">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            type={message.type}
            showAvatar={message.showAvatar}
          >
            {message.content}
          </MessageBubble>
        ))}

        {currentStep === 'otp' && messages.length > 2 && (
          <div className="flex gap-2 mb-4 ml-10">
            <button
              onClick={handleEditPhone}
              className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-2 rounded-full flex items-center gap-1 transition-colors"
            >
              <Edit className="w-3 h-3" />
              Edit Phone Number
            </button>
            <button
              onClick={handleResendOTP}
              className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-2 rounded-full flex items-center gap-1 transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              Resend OTP
            </button>
          </div>
        )}

        {currentStep === 'confirmation' && (
          <div className="flex gap-2 mb-4 ml-10">
            <button
              onClick={handleConfirm}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-full font-semibold transition-colors"
            >
              Confirm & Join
            </button>
            <button
              onClick={handleRetake}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-full font-semibold transition-colors"
            >
              Retake Photo
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {currentStep !== 'processing' && currentStep !== 'confirmation' && (
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type={currentStep === 'welcome' || currentStep === 'otp' ? 'number' : 'text'}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={
                  currentStep === 'welcome'
                    ? 'Enter 10-digit mobile number'
                    : currentStep === 'otp'
                    ? 'Enter 4-digit OTP'
                    : 'Enter EPIC number'
                }
                className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-red-600"
                maxLength={currentStep === 'welcome' ? 10 : currentStep === 'otp' ? 4 : undefined}
                disabled={isProcessing}
              />

              {currentStep === 'voter-id' && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-700 p-3 rounded-full transition-colors"
                    disabled={isProcessing}
                  >
                    <Camera className="w-6 h-6" />
                  </button>
                </>
              )}

              <button
                type="submit"
                className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-full transition-colors disabled:opacity-50"
                disabled={isProcessing || !inputValue.trim()}
              >
                <Send className="w-6 h-6" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
