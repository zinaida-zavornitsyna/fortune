import React, { useState, useEffect } from "react";
import useLocalStorage from "./hooks/useLocalStorage";
import Wheel from "./components/Wheel";
import History from "./components/History";
import "./styles/App.scss";

function App() {
  const [history, setHistory] = useLocalStorage("wheelHistory", []);
  const [stats, setStats] = useLocalStorage('wheelStats', {
    totalAttempts: 0,
    wins: 0,
    loses: 0,
    todayAttempts: 0,
    lastResetDate: new Date().toDateString()
  });
  const [isSpinning, setIsSpinning] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [notification, setNotification] = useState(null);
  const [isLimitExceeded, setIsLimitExceeded] = useState(false);

  useEffect(() => {
    const today = new Date().toDateString();
    if (stats.lastResetDate !== today) {
      setStats(prev => ({
        ...prev,
        todayAttempts: 0,
        lastResetDate: today
      }));
      setAttemptsLeft(5);
      setIsLimitExceeded(false);
    } else {
      const remaining = 5 - stats.todayAttempts;
      setAttemptsLeft(remaining);
      setIsLimitExceeded(remaining <= 0);
    }
  }, [stats.lastResetDate]);

  const showNotification = (message, type = 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSpinComplete = (prize, index) => {
    const newHistoryItem = {
      prize: prize.text,
      isWin: prize.isWin,
      timestamp: new Date().toISOString(),
      index: index
    };

    setHistory(prev => [newHistoryItem, ...prev.slice(0, 14)]);

    const newTodayAttempts = stats.todayAttempts + 1;
    const newAttemptsLeft = attemptsLeft - 1;
    
    setStats(prev => ({
      ...prev,
      totalAttempts: prev.totalAttempts + 1,
      todayAttempts: newTodayAttempts,
      wins: prize.isWin ? prev.wins + 1 : prev.wins,
      loses: !prize.isWin ? prev.loses + 1 : prev.loses
    }));

    setAttemptsLeft(newAttemptsLeft);
    
    if (newAttemptsLeft <= 0) {
      setIsLimitExceeded(true);
      showNotification('Дневной лимит попыток исчерпан!', 'error');
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Вы уверены? Вся история будет удалена!')) {
      setHistory([]);
      setStats({
        totalAttempts: 0,
        wins: 0,
        loses: 0,
        todayAttempts: stats.todayAttempts,
        lastResetDate: stats.lastResetDate
      });
      showNotification('История очищена', 'success');
    }
  };

  return (
    <div className="app">
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}
      
      <div className="wheel-container">
        <Wheel
          onSpinComplete={handleSpinComplete}
          attemptsLeft={attemptsLeft}
          isSpinning={isSpinning}
          setIsSpinning={setIsSpinning}
          showNotification={showNotification}
          isLimitExceeded={isLimitExceeded}
        />
      </div>

      <History
        history={history}
        stats={stats}
        onClearHistory={handleClearHistory}
        attemptsLeft={attemptsLeft}
      />
    </div>
  );
}

export default App;