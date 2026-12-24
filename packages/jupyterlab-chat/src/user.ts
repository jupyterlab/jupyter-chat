/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { IUser } from '@jupyter/chat';
import { User } from '@jupyterlab/services';

/**
 * A data model class that represents a user and implements the `IUser` interface.
 * Currently, this just just ensures that `user.mention_name` is always
 * accessible by defining it as a getter property.
 *
 * The constructor accepts an `identity: User.IIdentity | IUser | null` object.
 * If `identity == null`, this class provides default values for each required
 * field.
 *
 * TODO: should `identity` (from `LabChatModel.IOptions.user`) ever be `null`?
 */
export class LabChatUser implements IUser {
  constructor(identity: User.IIdentity | IUser | null) {
    this.username = identity?.username ?? 'user undefined';
    this.name = identity?.name;
    this.display_name = identity?.display_name;
    this.color = identity?.color;
    this.avatar_url = identity?.avatar_url;
    this.initials = identity?.initials;
    this.bot = !!identity?.bot || false;
  }

  get mention_name(): string {
    let mention_name = this.display_name || this.name || this.username;
    mention_name = mention_name.replace(/ /g, '-');
    return mention_name;
  }

  /**
   * The user as a simple object, to be stored in the shared model.
   * It does not include `mention_name`, which is always computed when reading.
   */
  toJSON(): IUser {
    return { ...this };
  }

  username: string;
  name?: string;
  display_name?: string;
  initials?: string;
  color?: string;
  avatar_url?: string;
  bot?: boolean;
}
