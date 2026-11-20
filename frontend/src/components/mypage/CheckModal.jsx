import "../../css/CheckModal.css";

const CheckModal = ({ message, onCancel, onConfirm }) => {
  return (
    <div className="modal-overlay">
      <div
        className="modal-box"
        role="alertdialog"
        aria-modal="true"
        aria-label="확인"
        aria-describedby="modal-message"
      >
        <h3 id="modal-message">{message}</h3>

        <div className="modal-buttons">
          <button type="button" onClick={onCancel}>
            취소
          </button>

          <button type="button" onClick={onConfirm}>
            확인
          </button>
        </div>
      </div>
    </div>
  );
};

export default CheckModal;