import React, { useEffect, useState } from "react";

interface PinModalProps {
  onSubmit: (pin: string) => void;
  shadowRoot: ShadowRoot;
  isInvalidPin: boolean;
}

const PinModal: React.FC<PinModalProps> = ({
  onSubmit,
  shadowRoot,
  isInvalidPin,
}) => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (isInvalidPin) {
      setErrorMessage("Wrong password. Please try again.");
    }
  }, [isInvalidPin]);

  const handleOtpChange = (target: HTMLInputElement, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = target.value;
    setOtp(newOtp);

    if (target.value && index < otp.length - 1) {
      const nextInput = shadowRoot.querySelector<HTMLInputElement>(
        `#otp-input-${index + 1}`
      );
      nextInput?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0) {
      const prevInput = shadowRoot.querySelector<HTMLInputElement>(
        `#otp-input-${index - 1}`
      );
      prevInput?.focus();
    }
  };

  const handleSubmit = () => {
    const pin = otp.join("");
    if (pin.length === otp.length) {
      onSubmit(pin);
      setErrorMessage("");
    } else {
      setErrorMessage("Please enter the complete PIN.");
    }
  };

  return (
    <div className="pin-modal-overlay">
      <div className="pin-modal-content">
        <h2>Enter PIN</h2>
        <div className="otp-inputs">
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`otp-input-${index}`}
              className="pin-input"
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpChange(e.target, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
            />
          ))}
        </div>
        {errorMessage && (
          <p className="error-message" style={{ color: "red" }}>
            {errorMessage}
          </p>
        )}
        <button onClick={handleSubmit} className="submit-button mt-2">
          Submit
        </button>
      </div>
    </div>
  );
};

export default PinModal;
