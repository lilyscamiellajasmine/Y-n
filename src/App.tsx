import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Volume2, VolumeX, LogOut } from 'lucide-react';
import {
  BotSpeed,
  CHAR_BY_ID,
  CharacterId,
  ClientMessage,
  EvidenceArtifact,
  GameMode,
  PublicRoomState,
  RoomId,
  ServerMessage,
} from '../shared/gameData';
import { LobbyScreen } from './components/LobbyScreen';
import { ApartmentBoard } from './components/ApartmentBoard';
import { NotebookMark, RightDossierPanel } from './components/RightDossierPanel';
import {
  AccusationModal,
  DisproveModal,
  EmergencyMeetingModal,
  GameOverModal,
  RevealDisproveModal,
  RulesModal,
  SuggestionModal,
} from './components/GameModals';
import { EvidenceArtifactModal } from './components/EvidenceArtifactModal';
import { LightNovelModal } from './components/LightNovelModal';
import {
  buildEndingNovelChapters,
  buildIntroNovelChapters,
} from '../shared/lore';
import {
  playDreadBell,
  playPaperSound,
  playStampSound,
  playStepSound,
  playVictoryChime,
  setMuted as setAudioMuted,
} from './lib/audio';

const SESSION_KEY = 'kttc_session_v1';

export default function App() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const prevDreadRef = useRef<number>(0);
  const prevPhaseRef = useRef<string>('LOBBY');

  const [connected, setConnected] = useState(false);
  const [roomState, setRoomState] = useState<PublicRoomState | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [introNovelOpen, setIntroNovelOpen] = useState(false);
  const [endingNovelOpen, setEndingNovelOpen] = useState(false);
  const [suggestionOpen, setSuggestionOpen] = useState(false);
  const [accusationOpen, setAccusationOpen] = useState(false);
  const [inspectedArtifactId, setInspectedArtifactId] = useState<string | null>(null);
  const [artifactFeedback, setArtifactFeedback] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [manualMarks, setManualMarks] = useState<Record<string, NotebookMark>>({});
  const [omenToast, setOmenToast] = useState<string | null>(null);
  const artifactModalOpenRef = useRef(false);
  const lastOmenPulseIdRef = useRef<string | null>(null);
  const prevMeetingIdRef = useRef<string | null>(null);

  const [initialInviteCode] = useState<string>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return (params.get('room') || '').toUpperCase().slice(0, 4);
    } catch {
      return '';
    }
  });

  const sendMsg = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }, []);

  useEffect(() => {
    let closedByEffect = false;

    const connect = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        // Attempt seamless session reconnect if we had an active room
        try {
          const savedRaw = sessionStorage.getItem(SESSION_KEY);
          if (savedRaw) {
            const saved = JSON.parse(savedRaw) as {
              roomCode: string;
              playerId: string;
              playerName: string;
            };
            if (saved.roomCode && saved.playerId) {
              ws.send(
                JSON.stringify({
                  type: 'join_room',
                  roomCode: saved.roomCode,
                  playerName: saved.playerName || 'Cư dân',
                  playerId: saved.playerId,
                } satisfies ClientMessage)
              );
            }
          }
        } catch {
          // ignore corrupted session
        }
      };

      ws.onmessage = (event) => {
        let data: ServerMessage;
        try {
          data = JSON.parse(event.data as string) as ServerMessage;
        } catch {
          return;
        }

        if (data.type === 'error') {
          if (artifactModalOpenRef.current) {
            setArtifactFeedback(data.message);
          } else {
            setErrorMsg(data.message);
            window.setTimeout(() => setErrorMsg(null), 4500);
          }
          return;
        }

        if (data.type === 'state') {
          const next = data.state;
          setErrorMsg(null);
          setRoomState(next);

          // Persist session for reconnect
          const me = next.players.find((p) => p.id === next.viewerPlayerId);
          try {
            sessionStorage.setItem(
              SESSION_KEY,
              JSON.stringify({
                roomCode: next.roomCode,
                playerId: next.viewerPlayerId,
                playerName: me?.name || 'Cư dân',
              })
            );
          } catch {
            // ignore
          }

          // Sound cues & Light Novel triggers on meaningful state transitions
          if (prevPhaseRef.current === 'LOBBY' && next.phase === 'PLAYING') {
            playPaperSound();
            setManualMarks({});
            setEndingNovelOpen(false);
            setInspectedArtifactId(null);
            setArtifactFeedback(null);
            setOmenToast(null);
            lastOmenPulseIdRef.current = null;
            setIntroNovelOpen(true);
          } else if (next.phase === 'PLAYING' && next.dread > prevDreadRef.current) {
            playDreadBell();
          } else if (prevPhaseRef.current === 'PLAYING' && next.phase === 'GAME_OVER') {
            if (next.gameOver?.winner === 'CIVILIANS') playVictoryChime();
            else playStampSound();
            setIntroNovelOpen(false);
            setEndingNovelOpen(true);
          }

          if (
            next.phase === 'PLAYING' &&
            next.viewerSecretRole === 'BA_DONG' &&
            next.viewerMediumAlert?.active &&
            next.viewerMediumAlert.pulseId &&
            next.viewerMediumAlert.pulseId !== lastOmenPulseIdRef.current
          ) {
            lastOmenPulseIdRef.current = next.viewerMediumAlert.pulseId;
            playDreadBell();
            setOmenToast(next.viewerMediumAlert.text);
            window.setTimeout(() => setOmenToast(null), 7000);
          }

          if (next.meeting?.id && next.meeting.id !== prevMeetingIdRef.current) {
            playDreadBell();
            setSuggestionOpen(false);
            setAccusationOpen(false);
          }
          prevMeetingIdRef.current = next.meeting?.id || null;

          prevDreadRef.current = next.dread;
          prevPhaseRef.current = next.phase;
        }
      };

      ws.onclose = () => {
        setConnected(false);
        if (!closedByEffect) {
          reconnectTimerRef.current = window.setTimeout(connect, 1800);
        }
      };
    };

    connect();

    return () => {
      closedByEffect = true;
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      wsRef.current?.close();
    };
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setAudioMuted(next);
  };

  const handleLeaveRoom = () => {
    sendMsg({ type: 'leave_room' });
    setRoomState(null);
    setManualMarks({});
    setOmenToast(null);
    lastOmenPulseIdRef.current = null;
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const handleCycleMark = (cardId: string) => {
    playPaperSound();
    setManualMarks((prev) => {
      const current = prev[cardId] || (roomState?.viewerKnownCardIds.includes(cardId) ? 'X' : '?');
      const next: NotebookMark = current === '?' ? 'X' : current === 'X' ? 'V' : '?';
      return { ...prev, [cardId]: next };
    });
  };

  const handleMove = (roomId: RoomId) => {
    playStepSound();
    sendMsg({ type: 'move_pawn', roomId });
  };

  const handleStayPut = () => {
    playStepSound();
    sendMsg({ type: 'stay_put' });
  };

  const handleSubmitSuggestion = (suspectCardId: string, weaponCardId: string) => {
    playPaperSound();
    sendMsg({ type: 'make_suggestion', suspectCardId, weaponCardId });
  };

  const handleSubmitAccusation = (
    suspectCardId: string,
    weaponCardId: string,
    roomCardId: string,
    accompliceCardId?: string
  ) => {
    playStampSound();
    sendMsg({ type: 'make_accusation', suspectCardId, accompliceCardId, weaponCardId, roomCardId });
  };

  const activeChar = roomState?.turnOrder[roomState.currentTurnIdx];
  const activePawn = activeChar ? roomState?.pawns[activeChar] : null;
  const activeCharDef = activeChar ? CHAR_BY_ID[activeChar] : null;
  const isDreadHigh =
    (roomState?.dread || 0) >= Math.round((roomState?.maxDread || 20) * 0.6);

  const inspectedArtifact: EvidenceArtifact | null = inspectedArtifactId
    ? roomState?.viewerArtifacts.find((a) => a.id === inspectedArtifactId) || null
    : null;
  const activeArtifact: EvidenceArtifact | null =
    inspectedArtifact || roomState?.viewerRoomDiscovery?.artifact || null;
  const isNewDiscoveryModal = !inspectedArtifact && Boolean(roomState?.viewerRoomDiscovery);
  const isMeetingActive = Boolean(roomState?.phase === 'PLAYING' && roomState?.meeting);
  artifactModalOpenRef.current = Boolean(
    activeArtifact && !introNovelOpen && !endingNovelOpen && !isMeetingActive
  );

  return (
    <div className="min-h-screen flex flex-col">
      <div className="fluorescent-tube" />

      {!roomState || roomState.phase === 'LOBBY' ? (
        <LobbyScreen
          connected={connected}
          roomState={roomState}
          defaultRoomCode={initialInviteCode}
          errorMsg={errorMsg}
          onCreateRoom={(name) => sendMsg({ type: 'create_room', playerName: name })}
          onJoinRoom={(code, name) =>
            sendMsg({ type: 'join_room', roomCode: code, playerName: name })
          }
          onSetMode={(mode: GameMode) => sendMsg({ type: 'set_mode', mode })}
          onSetCharCount={(count: 4 | 5 | 6 | 7 | 8) => sendMsg({ type: 'set_char_count', count })}
          onAddBots={() => sendMsg({ type: 'add_bots' })}
          onRemoveBots={() => sendMsg({ type: 'remove_bots' })}
          onDraftChar={(charId: CharacterId) => sendMsg({ type: 'draft_char', charId })}
          onStartGame={() => sendMsg({ type: 'start_game' })}
          onLeaveRoom={handleLeaveRoom}
          onOpenRules={() => setRulesOpen(true)}
          onOpenIntroStory={() => setIntroNovelOpen(true)}
        />
      ) : (
        <div className="flex flex-1 flex-col">
          {/* TOP BAR HUD */}
          <header className="border-b-2 border-[#4a4231] bg-[#191712] px-3 py-2.5 sm:px-4">
            <div className="mx-auto grid max-w-[1920px] grid-cols-1 items-center gap-3 md:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1.5fr_auto]">
              {/* Turn & Role */}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-mono-dossier text-[11px] text-[#aca389]">
                  <span>Phòng {roomState.roomCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>Vòng {roomState.round}/{roomState.maxRounds}</span>
                  <span aria-hidden="true">·</span>
                  <span className={roomState.viewerIsTraitor ? 'font-bold text-[#ff8f8f]' : 'text-[#7ec4b7]'}>
                    {roomState.viewerRoleLabel}
                  </span>
                </div>
                <div className="mt-0.5 truncate font-serif-dossier text-lg font-bold text-[#c8b653]">
                  {activeCharDef
                    ? `Lượt: ${activeCharDef.name} (${activePawn?.ownerName})`
                    : 'Đang chuẩn bị...'}
                </div>
              </div>

              {/* Dread Meter */}
              <div
                className={`rounded border px-3 py-2 ${
                  isDreadHigh
                    ? 'dread-pulsing border-[#d93636] bg-[#210f0f]'
                    : 'border-[#542626] bg-[#13110d]'
                }`}
              >
                <div className="flex items-center justify-between font-mono-dossier text-[11px]">
                  <span className="font-bold text-[#f2b3b3]">Thanh Oán Khí</span>
                  <span className="font-bold text-[#eb4646]">
                    {roomState.dread} / {roomState.maxDread}
                  </span>
                </div>
                <div className="mt-1.5 flex gap-[2px]">
                  {Array.from({ length: roomState.maxDread }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-2.5 flex-1 rounded-[1px] border ${
                        idx < roomState.dread
                          ? 'border-[#ff7a7a] bg-gradient-to-b from-[#e03a3a] to-[#871010] shadow-[0_0_6px_rgba(217,43,43,0.65)]'
                          : 'border-[#403530] bg-[#29221e]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Active Apartment Rules */}
              <div className="min-w-0 text-xs">
                <div className="font-mono-dossier text-[11px] font-bold text-[#e35b5b]">
                  Quy tắc chung cư hiệu lực ({roomState.activeRules.length}):
                </div>
                <div className="mt-1 space-y-0.5 text-[#dfd5b9]">
                  {roomState.activeRules.map((rule) => (
                    <div key={rule.id} className="truncate">
                      • {rule.title}
                    </div>
                  ))}
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#4a4231] bg-[#26221a] text-[#d6ceb7] hover:border-[#c8b653]"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setIntroNovelOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded border border-[#4a4231] bg-[#26221a] px-3 text-xs font-semibold text-[#84d9c9] hover:border-[#5ea396] whitespace-nowrap"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Truyện
                </button>
                <button
                  type="button"
                  onClick={() => setRulesOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded border border-[#4a4231] bg-[#26221a] px-3 text-xs font-semibold text-[#e8e0c9] hover:border-[#c8b653] whitespace-nowrap"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Luật chơi
                </button>
                <button
                  type="button"
                  onClick={handleLeaveRoom}
                  aria-label="Rời phòng"
                  className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#4a4231] bg-[#26221a] text-[#d6ceb7] hover:border-[#d93636]"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </header>

          {errorMsg && (
            <div
              role="alert"
              className="mx-auto mt-3 w-full max-w-[1440px] px-4"
            >
              <div className="rounded border border-[#d93636] bg-[#3a1212] px-4 py-2 text-center font-mono-dossier text-xs text-[#ffd4d4]">
                {errorMsg}
              </div>
            </div>
          )}

          {omenToast && (
            <div
              role="status"
              className="mx-auto mt-3 w-full max-w-[1440px] px-4"
            >
              <div className="rounded border border-[#c07cff] bg-[#2d143d] px-4 py-2.5 text-center font-mono-dossier text-xs font-bold text-[#f3deff] shadow-[0_0_24px_rgba(192,124,255,0.3)]">
                ✦ {omenToast}
              </div>
            </div>
          )}

          {/* MAIN WORKSPACE — Wide canvas giving the painted 3-floor battlemap maximum presence */}
          <main
            className={`mx-auto grid w-full max-w-[1920px] flex-1 gap-3.5 p-2.5 sm:p-3.5 ${
              mapExpanded
                ? 'grid-cols-1'
                : 'grid-cols-1 lg:grid-cols-[1fr_300px] xl:grid-cols-[1fr_320px]'
            }`}
          >
            <ApartmentBoard
              roomState={roomState}
              expanded={mapExpanded}
              onToggleExpand={() => setMapExpanded((prev) => !prev)}
              onMove={handleMove}
              onStayPut={handleStayPut}
              onOpenSuggestion={() => setSuggestionOpen(true)}
              onOpenAccusation={() => setAccusationOpen(true)}
              onUseAbility={() => {
                playPaperSound();
                sendMsg({ type: 'use_ability' });
              }}
              onPurify={() => {
                playVictoryChime();
                sendMsg({ type: 'purify_dread' });
              }}
              onSabotage={() => {
                playDreadBell();
                sendMsg({ type: 'traitor_sabotage' });
              }}
              onRedactClue={() => {
                playStampSound();
                sendMsg({ type: 'traitor_redact' });
              }}
              onSwapClue={() => {
                playPaperSound();
                sendMsg({ type: 'traitor_swap_clue' });
              }}
              onCallMeeting={() => {
                playDreadBell();
                sendMsg({ type: 'call_meeting' });
              }}
              onSetBotSpeed={(speed: BotSpeed) => sendMsg({ type: 'set_bot_speed', speed })}
            />

            <RightDossierPanel
              roomState={roomState}
              manualMarks={manualMarks}
              onCycleMark={handleCycleMark}
              onOpenArtifact={(art) => {
                playPaperSound();
                setArtifactFeedback(null);
                setInspectedArtifactId(art.id);
              }}
              onUseItem={(itemUid) => {
                playPaperSound();
                sendMsg({ type: 'use_item', itemUid });
              }}
            />
          </main>

          {/* GAME MODALS */}
          <SuggestionModal
            open={suggestionOpen && !isMeetingActive}
            roomState={roomState}
            onClose={() => setSuggestionOpen(false)}
            onSubmit={handleSubmitSuggestion}
          />
          <AccusationModal
            open={accusationOpen && !isMeetingActive && !roomState.viewerIsTraitor}
            roomState={roomState}
            onClose={() => setAccusationOpen(false)}
            onSubmit={handleSubmitAccusation}
          />
          {!isMeetingActive && (
            <>
              <DisproveModal
                roomState={roomState}
                onRespond={(cardId, fakeNoCard) => {
                  playPaperSound();
                  sendMsg({ type: 'respond_disprove', cardId, fakeNoCard });
                }}
              />
              <RevealDisproveModal
                roomState={roomState}
                onAck={() => {
                  playPaperSound();
                  sendMsg({ type: 'ack_disprove' });
                }}
              />
            </>
          )}
          <EvidenceArtifactModal
            artifact={activeArtifact}
            suppressed={introNovelOpen || endingNovelOpen || isMeetingActive}
            isNewDiscovery={isNewDiscoveryModal}
            wrongFeedback={artifactFeedback}
            onClearFeedback={() => setArtifactFeedback(null)}
            onSolve={(artifactId, optionId) => {
              playStampSound();
              sendMsg({ type: 'solve_artifact', artifactId, optionId });
            }}
            onClose={() => {
              playPaperSound();
              setArtifactFeedback(null);
              if (inspectedArtifactId) {
                setInspectedArtifactId(null);
              } else {
                sendMsg({ type: 'ack_room_clue' });
              }
            }}
          />
          <EmergencyMeetingModal
            roomState={roomState}
            onSendChat={(text) => {
              playPaperSound();
              sendMsg({ type: 'send_meeting_chat', text });
            }}
            onCastVote={(targetCharId) => {
              playStampSound();
              sendMsg({ type: 'cast_meeting_vote', targetCharId });
            }}
          />
          <GameOverModal
            roomState={roomState}
            suppressed={endingNovelOpen}
            onReadEpilogue={() => setEndingNovelOpen(true)}
            onRestartLobby={() => sendMsg({ type: 'restart_lobby' })}
            onLeaveRoom={handleLeaveRoom}
          />
          {roomState.phase === 'GAME_OVER' && roomState.gameOver && (
            <LightNovelModal
              open={endingNovelOpen}
              headerBadge="Hồi Kết · Biên Niên Khu B3"
              bookTitle={roomState.gameOver.motive.title}
              chapters={buildEndingNovelChapters(roomState.gameOver)}
              primaryLabel="Xem biên bản tổng kết"
              onFinish={() => setEndingNovelOpen(false)}
              onClose={() => setEndingNovelOpen(false)}
              spotlightChars={[
                {
                  label: 'Nạn nhân',
                  charId: roomState.gameOver.victim.charId,
                  subtitle: roomState.gameOver.victim.apartment,
                  grayscale: true,
                  borderTone: 'red',
                },
                {
                  label: 'Hung thủ thực sự',
                  charId: roomState.gameOver.solution.suspect.id.replace(/^sus_/, '') as CharacterId,
                  subtitle: roomState.gameOver.solution.room.name,
                  borderTone: 'gold',
                },
                ...(roomState.gameOver.solution.accomplice
                  ? [
                      {
                        label: 'Đồng phạm',
                        charId: roomState.gameOver.solution.accomplice.id.replace(
                          /^sus_/,
                          ''
                        ) as CharacterId,
                        subtitle: 'Tiếp tay gây án',
                        borderTone: 'red' as const,
                      },
                    ]
                  : []),
              ]}
            />
          )}
        </div>
      )}

      <LightNovelModal
        open={introNovelOpen}
        headerBadge="Tiểu Thuyết Ngắn · Hồ Sơ Khu B3"
        bookTitle="Biên Niên Khu Tập Thể Cũ"
        chapters={buildIntroNovelChapters(roomState?.phase === 'PLAYING' ? roomState.victim : null)}
        primaryLabel={roomState?.phase === 'PLAYING' ? 'Bắt đầu điều tra' : 'Đóng lại'}
        onFinish={() => {
          setIntroNovelOpen(false);
          if (roomState?.awaitingSoloIntro) sendMsg({ type: 'ready_to_play' });
        }}
        onClose={() => {
          setIntroNovelOpen(false);
          if (roomState?.awaitingSoloIntro) sendMsg({ type: 'ready_to_play' });
        }}
        spotlightOnFirst={false}
        spotlightChars={
          roomState?.phase === 'PLAYING' && roomState.victim
            ? [
                {
                  label: 'Nạn nhân đêm nay',
                  charId: roomState.victim.charId,
                  subtitle: `${roomState.victim.household} · ${roomState.victim.apartment}`,
                  grayscale: true,
                  borderTone: 'red',
                },
              ]
            : undefined
        }
      />

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </div>
  );
}
