import React, { useState } from 'react';
import { useGetFeesQuery, useRecordPaymentMutation } from '../redux/feeApi';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Toast from '../components/Toast';
import Modal from '../components/Modal';
import { FaMoneyBillWave, FaHistory, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';

const StudentFees = () => {
  const { data: fees, isLoading: feesLoading, refetch } = useGetFeesQuery();
  const [recordPayment, { isLoading: isPaying }] = useRecordPaymentMutation();
  
  const [selectedFee, setSelectedFee] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [toast, setToast] = useState(null);
  
  const [paymentData, setPaymentData] = useState({
    amount: '',
    paymentMethod: 'online',
    transactionId: '',
  });

  const handlePay = async (e) => {
    e.preventDefault();
    try {
      await recordPayment({
        id: selectedFee._id,
        ...paymentData,
        amount: Number(paymentData.amount),
      }).unwrap();
      
      setToast({ type: 'success', message: 'Payment successful! Receipt updated.' });
      setShowPaymentModal(false);
      refetch();
    } catch (error) {
      setToast({ type: 'error', message: error.data?.message || 'Payment failed' });
    }
  };

  if (feesLoading) return <Loader />;

  return (
    <div className="bg-bg p-6 text-text theme-transition">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-text">My Fees & Payments</h1>
        <p className="text-text-muted">View your fee structure and manage your payments</p>
      </div>

      {fees && fees.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Fee Overview Cards */}
          {fees.map((fee) => (
            <div key={fee._id} className="lg:col-span-2 space-y-6">
              <div className="card border-l-4 border-primary">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h2 className="text-xl font-bold">Academic Year: {fee.academicYear}</h2>
                      <p className="text-sm text-text-muted">{fee.classId?.name} - {fee.classId?.section}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      fee.status === 'paid' ? 'bg-success-soft text-success' :
                      fee.status === 'partially_paid' ? 'bg-warning-soft text-warning' :
                      'bg-danger-soft text-danger'
                    }`}>
                      {fee.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="bg-card-alt p-4 rounded-xl text-center">
                      <p className="text-xs text-text-muted uppercase mb-1">Total Fee</p>
                      <p className="text-xl font-bold">₹{fee.totalAmount}</p>
                    </div>
                    <div className="bg-success-soft p-4 rounded-xl text-center text-success">
                      <p className="text-xs uppercase mb-1">Paid</p>
                      <p className="text-xl font-bold">₹{fee.paidAmount}</p>
                    </div>
                    <div className="bg-danger-soft p-4 rounded-xl text-center text-danger">
                      <p className="text-xs uppercase mb-1">Remaining</p>
                      <p className="text-xl font-bold">₹{fee.dueAmount}</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => {
                        setSelectedFee(fee);
                        setPaymentData({ ...paymentData, amount: fee.dueAmount });
                        setShowPaymentModal(true);
                      }}
                      disabled={fee.status === 'paid'}
                      className="btn-primary flex-1 justify-center gap-2"
                    >
                      <FaMoneyBillWave />
                      Pay Now
                    </button>
                    <button
                      onClick={() => {
                        setSelectedFee(fee);
                        setShowHistoryModal(true);
                      }}
                      className="btn-secondary flex-1 justify-center gap-2"
                    >
                      <FaHistory />
                      View History
                    </button>
                  </div>
                </div>
              </div>

              {/* Payment Status Message */}
              {fee.status === 'paid' ? (
                <div className="bg-success-soft p-4 rounded-xl flex items-center gap-3 text-success">
                  <FaCheckCircle className="w-5 h-5" />
                  <p className="text-sm font-medium">Your fees for this academic year are fully paid. Thank you!</p>
                </div>
              ) : (
                <div className="bg-warning-soft p-4 rounded-xl flex items-center gap-3 text-warning">
                  <FaExclamationCircle className="w-5 h-5" />
                  <p className="text-sm font-medium">Please clear your pending dues of ₹{fee.dueAmount} as soon as possible.</p>
                </div>
              )}
            </div>
          ))}

          {/* Side Info */}
          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="font-bold mb-4">Payment Information</h3>
              <ul className="space-y-3 text-sm text-text-muted">
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5"></div>
                  <span>Online payments are processed securely.</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5"></div>
                  <span>Receipts are generated immediately after payment.</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5"></div>
                  <span>For cash payments, please visit the school office.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <EmptyState title="No Fee Records" description="You don't have any assigned fee records yet." icon="money" />
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <Modal isOpen={true} onClose={() => setShowPaymentModal(false)} title="Make a Payment">
          <form onSubmit={handlePay} className="space-y-4">
            <div className="p-4 bg-info-soft rounded-lg mb-4">
              <p className="text-sm text-info">You are paying for academic year <strong>{selectedFee.academicYear}</strong></p>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Amount to Pay * (Max: ₹{selectedFee.dueAmount})</label>
              <input
                type="number"
                value={paymentData.amount}
                onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                className="input-field"
                max={selectedFee.dueAmount}
                min="1"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Payment Method</label>
              <select
                value={paymentData.paymentMethod}
                onChange={(e) => setPaymentData({ ...paymentData, paymentMethod: e.target.value })}
                className="input-field"
                required
              >
                <option value="online">Online Payment (Mock)</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>
            {paymentData.paymentMethod === 'bank_transfer' && (
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Transaction ID / Reference Number</label>
                <input
                  type="text"
                  value={paymentData.transactionId}
                  onChange={(e) => setPaymentData({ ...paymentData, transactionId: e.target.value })}
                  className="input-field"
                  placeholder="Enter your bank reference ID"
                  required
                />
              </div>
            )}
            <div className="flex justify-end space-x-3 pt-4">
              <button type="button" onClick={() => setShowPaymentModal(false)} className="btn-secondary" disabled={isPaying}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={isPaying}>
                {isPaying ? 'Processing...' : 'Proceed to Pay'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* History Modal */}
      {showHistoryModal && (
        <Modal isOpen={true} onClose={() => setShowHistoryModal(false)} title="My Payment History" size="lg">
          <div className="space-y-4">
            {selectedFee.payments && selectedFee.payments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-card-alt text-left">
                      <th className="px-4 py-3 text-xs font-bold uppercase">Date</th>
                      <th className="px-4 py-3 text-xs font-bold uppercase">Amount</th>
                      <th className="px-4 py-3 text-xs font-bold uppercase">Method</th>
                      <th className="px-4 py-3 text-xs font-bold uppercase">Reference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {selectedFee.payments.map((payment, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3 text-sm">{new Date(payment.paymentDate).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-sm font-bold text-success">₹{payment.amount}</td>
                        <td className="px-4 py-3 text-sm capitalize">{payment.paymentMethod.replace('_', ' ')}</td>
                        <td className="px-4 py-3 text-sm text-text-muted">{payment.transactionId || 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center py-8 text-text-muted">No payments recorded yet.</p>
            )}
            <div className="flex justify-end pt-4">
              <button onClick={() => setShowHistoryModal(false)} className="btn-primary">Close</button>
            </div>
          </div>
        </Modal>
      )}

      {toast && (
        <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}
    </div>
  );
};

export default StudentFees;
