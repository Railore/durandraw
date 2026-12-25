/** @jsxImportSource solid-js */

import clsx from "clsx";
import { createSignal, Match, Show, Switch } from "solid-js";

import { getClientColor, getNameInitial } from "../clients";

import { collaboratorPaths } from "./actionIconPaths";
import { createTranslation } from "./createTranslation";

import "./Avatar.scss";

import type { SolidActionPanelProps } from "../actions/types";
import type { GoToCollaboratorComponentProps } from "./UserList";

function StatusIcon(props: { name: keyof typeof collaboratorPaths }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      {collaboratorPaths[props.name].map((d) => (
        <path d={d} />
      ))}
    </svg>
  );
}

export const collaboratorPanel = (props: SolidActionPanelProps) => {
  const translate = createTranslation();
  const data = () => props.data as GoToCollaboratorComponentProps;
  const user = () => data().collaborator;
  const [failedUrl, setFailedUrl] = createSignal<string>();
  const avatar = () =>
    user().avatarUrl === failedUrl() ? undefined : user().avatarUrl;
  const initial = () => getNameInitial(user().username);
  const status = () =>
    clsx({
      "is-followed": data().isBeingFollowed,
      "is-current-user": user().isCurrentUser,
      "is-speaking": user().isSpeaking,
      "is-in-call": user().isInCall,
      "is-muted": user().isMuted,
    });
  const callStatus = () => (
    <Switch
      fallback={
        <div title={translate()("userList.hint.inCall")}>
          <StatusIcon name="microphone" />
        </div>
      }
    >
      <Match when={user().isSpeaking}>
        <div
          class="UserList__collaborator-status-icon-speaking-indicator"
          title={translate()("userList.hint.isSpeaking")}
        >
          <div />
          <div />
          <div />
        </div>
      </Match>
      <Match when={user().isMuted}>
        <div
          class="UserList__collaborator-status-icon-microphone-muted"
          title={translate()("userList.hint.micMuted")}
        >
          <StatusIcon name="microphoneMuted" />
        </div>
      </Match>
    </Switch>
  );
  return (
    <div
      class={clsx(
        "UserList__collaborator",
        status(),
        data().withName
          ? "dropdown-menu-item dropdown-menu-item-base"
          : "UserList__collaborator--avatar-only",
      )}
      style={{ "--avatar-size": data().withName ? "1.5rem" : undefined }}
      onClick={() => {
        if (data().withName && !user().isCurrentUser) {
          props.updateData(user());
        }
      }}
    >
      <div
        class={clsx("Avatar", status())}
        style={{
          background: avatar()
            ? undefined
            : getClientColor(data().socketId, user()),
        }}
        onClick={() => {
          if (!data().withName) {
            props.updateData(user());
          }
        }}
      >
        <Show when={avatar()} keyed fallback={initial()}>
          {(url) => (
            <img
              class="Avatar-img"
              src={url}
              alt={initial()}
              referrerPolicy="no-referrer"
              onError={() => setFailedUrl(url)}
            />
          )}
        </Show>
      </div>
      <Show
        when={data().withName}
        fallback={
          <Show when={user().isInCall}>
            <div class="UserList__collaborator-status-icon">{callStatus()}</div>
          </Show>
        }
      >
        <div class="UserList__collaborator-name">{user().username}</div>
        <div class="UserList__collaborator-status-icons" aria-hidden="true">
          <Show when={data().isBeingFollowed}>
            <div
              class="UserList__collaborator-status-icon-is-followed"
              title={translate()("userList.hint.followStatus")}
            >
              <StatusIcon name="eye" />
            </div>
          </Show>
          {user().isCurrentUser && ` (${translate()("labels.you")})`}
          <Show when={user().isInCall}>{callStatus()}</Show>
        </div>
      </Show>
    </div>
  );
};
